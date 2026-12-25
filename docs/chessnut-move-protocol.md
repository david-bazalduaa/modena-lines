# Chessnut Move BLE Protocol Specification

Verified Bluetooth Low Energy (BLE) specification for the **Chessnut Move** robotic e-board (and compatible Classic Chessnut boards), reverse-engineered and cross-verified from:
1. [`chessnutech/Chessnut_eBoards`](https://github.com/chessnutech/Chessnut_eBoards)
2. [`NSStudent/EasyLinkSwiftSDK`](https://github.com/NSStudent/EasyLinkSwiftSDK)

This document serves as the single source of truth for `src/hardware/chessnut-move.js`.

---

## 1. Device Discovery & Board Profiles

Chessnut boards advertise over BLE with a device name starting with `"Chessnut"`.

| Profile | Advertised Name Rule | Capabilities |
| :--- | :--- | :--- |
| **`move`** | `name === "Chessnut Move"` | Real-time FEN, robotic `setAutoMove` / `stopAutoMove`, RGB color LEDs (`off`, `red`, `green`, `blue`), Move battery query (`0x41 0x01 0x0C`), 34-piece telemetry (`0x41 0x01 0x0B`). |
| **`classic`** | `name.startsWith("Chessnut") && name !== "Chessnut Move"` (Air, Air+, Go, Pro) | Real-time FEN, monochrome per-square LEDs (`0x0A 0x08`), Classic battery query (`0x29 0x01 0x00`). No robotic movement. |

### Web Bluetooth `requestDevice` Filter
```js
navigator.bluetooth.requestDevice({
  filters: [{ namePrefix: 'Chessnut' }],
  optionalServices: [
    '1b7e8261-2877-41c3-b46e-cf057c562023',
    '1b7e8271-2877-41c3-b46e-cf057c562023'
  ]
});
```

---

## 2. BLE Services & Characteristics

All UUIDs are lowercase 128-bit GATT identifiers shared across Chessnut Move and Classic profiles:

| Role | Service / Characteristic | UUID | Properties |
| :--- | :--- | :--- | :--- |
| **FEN Service** | Primary Service | `1b7e8261-2877-41c3-b46e-cf057c562023` | - |
| **FEN Notify** | FEN Data Characteristic | `1b7e8262-2877-41c3-b46e-cf057c562023` | `Notify` |
| **Operation Service** | Primary Service | `1b7e8271-2877-41c3-b46e-cf057c562023` | - |
| **Ops Write** | Command Write Characteristic | `1b7e8272-2877-41c3-b46e-cf057c562023` | `Write` / `WriteWithoutResponse` |
| **Ops Notify** | Command Response Characteristic | `1b7e8273-2877-41c3-b46e-cf057c562023` | `Notify` / `Read` |
| **File Service** *(optional)* | OTB Storage Service / Notify | `1b7e8281-2877-41c3-b46e-cf057c562023` / `1b7e8283-...` | `Notify` (not required for live play) |

### Transport Write Pacing, GATT Write Types & Serialization
- Serialize all outgoing command writes through a FIFO queue with a **200 ms minimum interval** (`minimumWriteInterval = 0.2s` in `CoreBluetoothEasyLinkTransport.swift`) so back-to-back commands (e.g., LED flash followed by `setAutoMove`) are never dropped by the board's BLE controller.
- **Per-Command GATT Write Types** (verified against `chessnutech/chess_move_api` / `chessnut-move-rs`):
  - **Session Control & Status Queries (`[0x21, 0x01, 0x00]`, `[0x41, 0x01, 0x0C]`, `[0x41, 0x01, 0x0B]`, `[0x29, 0x01, 0x00]`)**: Use **GATT Write With Response** (`writeValueWithResponse`). Sending `[0x21, 0x01, 0x00]` with response enables real-time position streaming and emits an acknowledgement `[0x23, 0x01, 0x00]` on `1b7e8273-...`.
  - **Streaming Motion & LED Commands (`[0x42, 0x21, ...]` and `[0x43, 0x20, ...]`)**: Use **GATT Write Without Response** (`writeValueWithoutResponse` when supported by characteristic properties, falling back to `writeValueWithResponse`).

---

## 3. Initialization Handshake & Real-Time FEN Reporting

After connecting to the GATT server:
1. Discover **FEN Service** (`1b7e8261-...`) and **Operation Service** (`1b7e8271-...`).
2. Subscribe to notifications (`startNotifications()`) on both:
   - **FEN Notify** (`1b7e8262-...`)
   - **Ops Notify** (`1b7e8273-...`)
3. Enable real-time FEN reporting by writing **3 bytes** to **Ops Write** (`1b7e8272-...`):
   ```text
   [0x21, 0x01, 0x00]
   ```
   *(Note: `[0x21, 0x01, 0x01]` switches the board into OTB file upload mode and suspends real-time FEN notifications.)*
4. Optionally query battery status (`[0x41, 0x01, 0x0C]` on Move, `[0x29, 0x01, 0x00]` on Classic).

---

## 4. FEN Packet Layout & Nibble-Packing Codec

### Incoming FEN Notification Packet (`1b7e8262-...`)
- Minimum valid packet length: **34 bytes** (Classic boards emit **36 bytes** `[0x01, 0x22, ...32 bytes..., 2 trailing bytes]`; Chessnut Move emits **38 bytes** `[0x01, 0x24, ...32 bytes..., 4 trailing bytes]`).
- Bytes `[0..1]`: Packet header (`0x01`, payload length).
- **Bytes `[2..33]` (32 bytes / 64 nibbles)**: Board square state (64 squares, 4 bits per square).
- Bytes `[34..end]`: Trailing metadata/padding bytes (ignored for placement decoding).

### 4-Bit Piece Code Table
| Nibble (`0x0`..`0xC`) | Decimal | FEN Symbol | Piece |
| :---: | :---: | :---: | :--- |
| `0x0` | `0` | *(empty)* | Empty square |
| `0x1` | `1` | `q` | Black Queen |
| `0x2` | `2` | `k` | Black King |
| `0x3` | `3` | `b` | Black Bishop |
| `0x4` | `4` | `p` | Black Pawn |
| `0x5` | `5` | `n` | Black Knight |
| `0x6` | `6` | `R` | White Rook |
| `0x7` | `7` | `P` | White Pawn |
| `0x8` | `8` | `r` | Black Rook |
| `0x9` | `9` | `B` | White Bishop |
| `0xA` | `10` | `N` | White Knight |
| `0xB` | `11` | `Q` | White Queen |
| `0xC` | `12` | `K` | White King |

### Square & Nibble Ordering (`h8 -> g8 -> ... -> a8 -> h7 -> ... -> a1`)
Let:
- `row` in `0..7` correspond to **Rank 8 (`row = 0`) down to Rank 1 (`row = 7`)**.
- `file` in `0..7` correspond to **File `a` (`file = 0`) through File `h` (`file = 7`)**.
- `protocolColumn = 7 - file` (so `h` = `0`, `g` = `1`, `f` = `2`, `e` = `3`, `d` = `4`, `c` = `5`, `b` = `6`, `a` = `7`).

Within the 32-byte payload `boardData[0..31]` (which sits at `packet[2..33]` in incoming notifications):
- `byteIndex = Math.floor((row * 8 + protocolColumn) / 2)`
- **Even `protocolColumn` (`0, 2, 4, 6` -> files `h, f, d, b`)**: stored in the **low nibble** (`boardData[byteIndex] & 0x0F`).
- **Odd `protocolColumn` (`1, 3, 5, 7` -> files `g, e, c, a`)**: stored in the **high nibble** (`(boardData[byteIndex] >> 4) & 0x0F`).

For example, byte `boardData[0]` (`packet[2]`) encodes `h8` in bits `0..3` and `g8` in bits `4..7`; byte `boardData[3]` (`packet[5]`) encodes `b8` in bits `0..3` and `a8` in bits `4..7`.

Decoded FEN strings represent **only the placement field** (first field of a standard FEN, e.g. `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR`).

### Physical Board Orientation Flip
When the user physically rotates the board 180 degrees (`flipped = true`), square `(row, file)` on the physical hardware corresponds to logical chess square `(7 - row, 7 - file)`, which is equivalent to reversing the rank order and reversing the file order within each rank of the placement FEN:
- Decoding physical packet -> logical placement: reverse all 8 ranks and reverse the 8 expanded squares within each rank.
- Encoding logical placement -> physical `setAutoMove` / LED payload: apply the exact same 180-degree rotation before nibble packing (since 180-degree rotation is an involution).

---

## 5. Robotic Movement Commands (Chessnut Move Only)

### `setAutoMove(fen, force = false)`
Commands the Chessnut Move's self-moving pieces to transition to the target placement FEN.
- Characteristic: **Ops Write** (`1b7e8272-...`, `WriteWithoutResponse`)
- Total length: **35 bytes**
- Byte structure:
  ```text
  Byte [0]     : 0x42
  Byte [1]     : 0x21 (33-byte payload length)
  Bytes [2..33]: 32-byte encoded board placement (encodePlacement(fen))
  Byte [34]    : modeFlag -> 0x00 = Force (continues despite user piece touch)
                             0x01 = Normal (stops automatic movement if user moves a piece)
  ```
  > **Critical Verified Detail (`EasyLinkCodec.swift:132`, `chessnut-move-rs/src/protocol/command.rs:80-106`):** `force: true` encodes `0x00` (`AutoMoveMode::Force`), whereas `force: false` encodes `0x01` (`AutoMoveMode::Normal`). Interactive gameplay should default to `Normal` (`0x01`) so the firmware immediately yields and resumes sensor notifications when the user picks up a piece.

### `stopAutoMove()`
Immediately halts all active robotic piece motion on the board.
- Characteristic: **Ops Write** (`1b7e8272-...`, `WriteWithoutResponse`)
- Total length: **35 bytes**
- Byte structure:
  ```text
  Byte [0]     : 0x42
  Byte [1]     : 0x21
  Bytes [2..34]: 33 zero bytes (0x00 * 33)
  ```

### Position Notifications During & After Auto-Move
Per `chessnut-move-rs` (`event.rs:53-55`, `command.rs:136-138`), real-time `1b7e8262-...` position notifications are **suppressed by the board firmware while an automatic movement is actively occurring**, and only fire when square occupancy changes outside active auto-move. In particular, once an auto-move finishes (or if the physical pieces were already at the target FEN), the board may not emit a redundant post-move notification until the human player physically lifts a piece for their turn. Consequently, the host controller must never drop human move notifications waiting indefinitely for a synthetic post-auto-move arrival packet.

---

## 6. Per-Square LED Control Commands

### Chessnut Move Color LEDs (`profile === 'move'`)
- Characteristic: **Ops Write** (`1b7e8272-...`)
- Total length: **34 bytes**
- Byte structure:
  ```text
  Byte [0]     : 0x43
  Byte [1]     : 0x20 (32-byte payload length)
  Bytes [2..33]: 32-byte nibble-packed LED color matrix (same square/nibble order as FEN)
  ```
- **Color Nibble Values (`LEDColor`)**:
  - `0` (`0x0`): Off
  - `1` (`0x1`): Red
  - `2` (`0x2`): Green
  - `3` (`0x3`): Blue

*(Verified example from `EasyLinkCodecTests.swift:42-53`: setting `h8 = red (1)` and `g8 = green (2)` produces `command[0..2] = [0x43, 0x20, 0x21]`.)*

### Classic Board Monochrome LEDs (`profile === 'classic'`)
- Characteristic: **Ops Write** (`1b7e8272-...`)
- Total length: **10 bytes**
- Byte structure:
  ```text
  [0x0A, 0x08, row0, row1, row2, row3, row4, row5, row6, row7]
  ```
  where `row0..row7` correspond to Rank 8 down to Rank 1, and bit `(1 << (7 - file))` (`file = 0..7` for `a..h`) sets that square's LED (`1` = on, `0` = off).

---

## 7. Battery & Piece Telemetry Commands

### Battery Status
| Profile | Request (`1b7e8272-...`) | Response (`1b7e8273-...`) | Decoding |
| :--- | :--- | :--- | :--- |
| **`move`** | `[0x41, 0x01, 0x0C]` (3 bytes) | `[0x41, 0x03, 0x0C, charging, level]` (5 bytes) | `isCharging = (res[3] === 1)`, `percentage = res[4]` (`0..100`) |
| **`classic`** | `[0x29, 0x01, 0x00]` (3 bytes) | `[0x2A, 0x02, raw, reserved]` (4 bytes) | `isCharging = ((res[2] & 0x80) !== 0)`, `percentage = (res[2] & 0x7F)` |

### Chessnut Move Individual Piece Status (`profile === 'move'`)
- Request (`1b7e8272-...`): `[0x41, 0x01, 0x0B]` (3 bytes)
- Response (`1b7e8273-...`): `[0x41, 0x89, 0x0B, ...136 bytes...]` (139 bytes total)
- Payload consists of **34 four-byte records** `[identityCode, x, y, batteryPercentage]` corresponding in fixed order to:
  ```text
  P, P, P, P, P, P, P, P, R, R, N, N, B, B, Q, Q, K,
  p, p, p, p, p, p, p, p, r, r, n, n, b, b, q, q, k
  ```
