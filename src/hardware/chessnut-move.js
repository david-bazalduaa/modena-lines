/* ============================================================
   CHESSNUT MOVE WEB BLUETOOTH DRIVER & EASYLINK BLE CODEC
   Implements the verified BLE protocol specification documented
   in docs/chessnut-move-protocol.md.
   ============================================================ */

export const CHESSNUT_BLE = Object.freeze({
  DEVICE_NAME_PREFIX: 'Chessnut',
  MOVE_EXACT_NAME: 'Chessnut Move',

  FEN_SERVICE_UUID: '1b7e8261-2877-41c3-b46e-cf057c562023',
  FEN_NOTIFY_CHAR_UUID: '1b7e8262-2877-41c3-b46e-cf057c562023',

  OPS_SERVICE_UUID: '1b7e8271-2877-41c3-b46e-cf057c562023',
  OPS_WRITE_CHAR_UUID: '1b7e8272-2877-41c3-b46e-cf057c562023',
  OPS_NOTIFY_CHAR_UUID: '1b7e8273-2877-41c3-b46e-cf057c562023',

  ENABLE_REALTIME_CMD: Object.freeze([0x21, 0x01, 0x00]),
  REALTIME_ACK_HEADER: 0x23,
  CLASSIC_BATTERY_CMD: Object.freeze([0x29, 0x01, 0x00]),
  MOVE_BATTERY_CMD: Object.freeze([0x41, 0x01, 0x0C]),
  MOVE_PIECE_STATUS_CMD: Object.freeze([0x41, 0x01, 0x0B]),

  MIN_WRITE_INTERVAL_MS: 50,
  MIN_CONTROL_WRITE_INTERVAL_MS: 120
});

export const LED_COLOR = Object.freeze({
  OFF: 0,
  RED: 1,
  GREEN: 2,
  BLUE: 3
});

const PIECE_BY_CODE = Object.freeze([
  null, 'q', 'k', 'b', 'p', 'n', 'R', 'P', 'r', 'B', 'N', 'Q', 'K'
]);

const CODE_BY_PIECE = Object.freeze({
  q: 1, k: 2, b: 3, p: 4, n: 5,
  R: 6, P: 7, r: 8, B: 9, N: 10, Q: 11, K: 12
});

const MOVE_PIECE_ORDER = Object.freeze([
  'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'R', 'R', 'N', 'N', 'B', 'B', 'Q', 'Q', 'K',
  'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'r', 'r', 'n', 'n', 'b', 'b', 'q', 'q', 'k'
]);

const START_PLACEMENT = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

/**
 * Extracts the first field (piece placement) from a full or partial FEN string.
 * Supports `'start'` shorthand.
 * @param {string} fen
 * @returns {string}
 */
export function extractPlacement(fen) {
  if (!fen || fen === 'start') return START_PLACEMENT;
  return String(fen).trim().split(/\s+/)[0];
}

/**
 * Expands a FEN placement string into an 8x8 array of piece characters or null.
 * `grid[row][file]` where `row` 0..7 = Rank 8..1, `file` 0..7 = File a..h.
 * @param {string} fen
 * @returns {Array<Array<string|null>>}
 */
export function placementToGrid(fen) {
  const placement = extractPlacement(fen);
  const ranks = placement.split('/');
  if (ranks.length !== 8) {
    throw new Error(`FEN placement must contain 8 ranks, received ${ranks.length}.`);
  }

  const grid = Array.from({ length: 8 }, () => Array(8).fill(null));

  for (let row = 0; row < 8; row++) {
    const rankStr = ranks[row];
    let file = 0;
    for (let i = 0; i < rankStr.length; i++) {
      const ch = rankStr[i];
      if (ch >= '1' && ch <= '8') {
        const count = ch.charCodeAt(0) - 48;
        if (file + count > 8) {
          throw new Error(`Invalid empty-square count in rank ${8 - row}.`);
        }
        file += count;
      } else {
        if (file >= 8) {
          throw new Error(`Too many files in rank ${8 - row}.`);
        }
        if (!(ch in CODE_BY_PIECE)) {
          throw new Error(`Unsupported FEN piece '${ch}'.`);
        }
        grid[row][file] = ch;
        file += 1;
      }
    }
    if (file !== 8) {
      throw new Error(`Rank ${8 - row} contains ${file} files instead of 8.`);
    }
  }

  return grid;
}

/**
 * Serializes an 8x8 grid (`row` 0..7 = Rank 8..1, `file` 0..7 = File a..h) into a placement FEN.
 * @param {Array<Array<string|null>>} grid
 * @returns {string}
 */
export function gridToPlacement(grid) {
  let fen = '';
  for (let row = 0; row < 8; row++) {
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const piece = grid[row][file];
      if (piece) {
        if (empty > 0) {
          fen += String(empty);
          empty = 0;
        }
        fen += piece;
      } else {
        empty += 1;
      }
    }
    if (empty > 0) fen += String(empty);
    if (row < 7) fen += '/';
  }
  return fen;
}

/**
 * Rotates a placement FEN 180 degrees (used when the physical board is rotated).
 * @param {string} fen
 * @returns {string}
 */
export function rotatePlacement180(fen) {
  const grid = placementToGrid(fen);
  const rotated = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (__, f) => grid[7 - r][7 - f])
  );
  return gridToPlacement(rotated);
}

/**
 * Converts algebraic square notation (`"e4"`) to `{ row, file }`
 * where `row` 0..7 = Rank 8..1 and `file` 0..7 = File a..h.
 * @param {string} square
 * @returns {{ row: number, file: number } | null}
 */
export function squareToGridCoords(square) {
  if (typeof square !== 'string' || square.length !== 2) return null;
  const file = square.charCodeAt(0) - 97;
  const rank = parseInt(square[1], 10);
  if (file < 0 || file > 7 || Number.isNaN(rank) || rank < 1 || rank > 8) return null;
  return { row: 8 - rank, file };
}

function writeNibble(value, row, protocolColumn, bytes) {
  const index = Math.floor((row * 8 + protocolColumn) / 2);
  if (protocolColumn % 2 === 0) {
    bytes[index] = (bytes[index] & 0xF0) | (value & 0x0F);
  } else {
    bytes[index] = (bytes[index] & 0x0F) | ((value & 0x0F) << 4);
  }
}

/**
 * Decodes a FEN placement string from a raw Chessnut FEN notification packet (>= 34 bytes).
 * Bytes `[2..33]` store 64 4-bit piece codes ordered `h8 -> g8 -> ... -> a8 -> h7 -> ... -> a1`.
 * @param {Uint8Array|Array<number>} packet
 * @returns {string}
 */
export function decodePlacementFromPacket(packet) {
  if (!packet || packet.length < 34) {
    throw new Error('FEN packet must contain at least 34 bytes.');
  }

  let fen = '';
  let emptySquares = 0;

  for (let row = 0; row < 8; row++) {
    for (let col = 7; col >= 0; col--) {
      const packetIndex = Math.floor((row * 8 + col) / 2) + 2;
      const byteVal = packet[packetIndex];
      const pieceCode = (col % 2 === 0) ? (byteVal & 0x0F) : ((byteVal >> 4) & 0x0F);

      if (pieceCode >= PIECE_BY_CODE.length) {
        throw new Error(`Unknown Chessnut piece code ${pieceCode}.`);
      }

      const piece = PIECE_BY_CODE[pieceCode];
      if (piece) {
        if (emptySquares > 0) {
          fen += String(emptySquares);
          emptySquares = 0;
        }
        fen += piece;
      } else {
        emptySquares += 1;
      }
    }

    if (emptySquares > 0) {
      fen += String(emptySquares);
      emptySquares = 0;
    }
    if (row < 7) fen += '/';
  }

  return fen;
}

/**
 * Encodes a FEN string (full or placement-only) into the 32-byte nibble-packed board payload.
 * @param {string} fen
 * @returns {Uint8Array}
 */
export function encodePlacementToBytes(fen) {
  const grid = placementToGrid(fen);
  const boardData = new Uint8Array(32);

  for (let row = 0; row < 8; row++) {
    for (let file = 0; file < 8; file++) {
      const ch = grid[row][file];
      if (ch) {
        const code = CODE_BY_PIECE[ch];
        writeNibble(code, row, 7 - file, boardData);
      }
    }
  }

  return boardData;
}

/**
 * Builds the 35-byte Chessnut Move `setAutoMove` command:
 * `[0x42, 0x21, ...32 placement bytes..., force ? 0x00 : 0x01]`.
 * `force = false` (`0x01`, Normal mode) stops auto-move cleanly when a user touches a piece.
 * `force = true` (`0x00`, Force mode) continues toward target despite user interaction.
 * @param {string} fen
 * @param {boolean} [force=false]
 * @returns {Uint8Array}
 */
export function buildMoveAutoMoveCommand(fen, force = false) {
  const payload = encodePlacementToBytes(fen);
  const cmd = new Uint8Array(35);
  cmd[0] = 0x42;
  cmd[1] = 0x21;
  cmd.set(payload, 2);
  cmd[34] = force ? 0x00 : 0x01;
  return cmd;
}

/**
 * Builds the 35-byte Chessnut Move `stopAutoMove` command:
 * `[0x42, 0x21, ...33 zero bytes...]`.
 * @returns {Uint8Array}
 */
export function buildMoveStopAutoMoveCommand() {
  const cmd = new Uint8Array(35);
  cmd[0] = 0x42;
  cmd[1] = 0x21;
  return cmd;
}

/**
 * Builds the 34-byte Chessnut Move color LED command (`[0x43, 0x20, ...32 nibble bytes...]`)
 * from an 8x8 color matrix (`row` 0..7 = Rank 8..1, `file` 0..7 = File a..h).
 * @param {Array<Array<number>>} colorMatrix
 * @returns {Uint8Array}
 */
export function buildMoveLedCommand(colorMatrix) {
  const cmd = new Uint8Array(34);
  cmd[0] = 0x43;
  cmd[1] = 0x20;
  const ledBytes = new Uint8Array(32);

  for (let row = 0; row < 8; row++) {
    for (let file = 0; file < 8; file++) {
      const colorVal = (colorMatrix[row] && colorMatrix[row][file]) ? (colorMatrix[row][file] & 0x03) : 0;
      if (colorVal !== 0) {
        writeNibble(colorVal, row, 7 - file, ledBytes);
      }
    }
  }

  cmd.set(ledBytes, 2);
  return cmd;
}

/**
 * Builds the 10-byte Classic Chessnut monochrome LED command (`[0x0A, 0x08, ...8 row bytes...]`).
 * @param {Array<Array<number>>} colorMatrix
 * @returns {Uint8Array}
 */
export function buildClassicLedCommand(colorMatrix) {
  const cmd = new Uint8Array(10);
  cmd[0] = 0x0A;
  cmd[1] = 0x08;
  for (let row = 0; row < 8; row++) {
    let rowByte = 0;
    for (let file = 0; file < 8; file++) {
      if (colorMatrix[row] && colorMatrix[row][file] !== LED_COLOR.OFF) {
        rowByte |= (1 << (7 - file));
      }
    }
    cmd[2 + row] = rowByte;
  }
  return cmd;
}

/**
 * Parses a battery response packet from `1b7e8273-2877-41c3-b46e-cf057c562023`.
 * Supports both Chessnut Move (`0x41 0x03 0x0C`) and Classic (`0x2A 0x02`) packets.
 * @param {'move'|'classic'} profile
 * @param {Uint8Array|Array<number>} response
 * @returns {{ percentage: number, isCharging: boolean } | null}
 */
export function parseBatteryResponse(profile, response) {
  if (!response || response.length < 4) return null;
  if (profile === 'move' || (response.length >= 5 && response[0] === 0x41 && response[1] === 0x03 && response[2] === 0x0C)) {
    if (response.length >= 5 && response[0] === 0x41 && response[1] === 0x03 && response[2] === 0x0C) {
      return {
        percentage: Math.max(0, Math.min(100, Number(response[4]))),
        isCharging: response[3] === 1
      };
    }
  }
  if (response[0] === 0x2A && response[1] === 0x02) {
    const raw = response[2];
    return {
      percentage: Math.max(0, Math.min(100, raw & 0x7F)),
      isCharging: (raw & 0x80) !== 0
    };
  }
  return null;
}

/**
 * Parses Chessnut Move 34-piece status telemetry (`[0x41, 0x89, 0x0B, ...136 bytes...]`).
 * @param {Uint8Array|Array<number>} response
 * @returns {Array<{ index: number, piece: string, identityCode: number, x: number, y: number, batteryPercentage: number }> | null}
 */
export function parseMovePieceStatusResponse(response) {
  if (!response || response.length < 3 + MOVE_PIECE_ORDER.length * 4) return null;
  if (response[0] !== 0x41 || response[1] !== 0x89 || response[2] !== 0x0B) return null;

  const records = [];
  for (let i = 0; i < MOVE_PIECE_ORDER.length; i++) {
    const offset = 3 + i * 4;
    records.push({
      index: i,
      piece: MOVE_PIECE_ORDER[i],
      identityCode: response[offset],
      x: response[offset + 1],
      y: response[offset + 2],
      batteryPercentage: response[offset + 3]
    });
  }
  return records;
}

/**
 * Resolves the Chessnut board profile (`'move'` or `'classic'`) from the advertised device name.
 * @param {string} [deviceName]
 * @returns {'move'|'classic'}
 */
export function detectBoardProfile(deviceName) {
  const name = String(deviceName || '').trim();
  if (name === CHESSNUT_BLE.MOVE_EXACT_NAME || /\bMove\b/i.test(name)) {
    return 'move';
  }
  return 'classic';
}

/**
 * Modular Web Bluetooth driver for Chessnut Move (and Classic Chessnut e-boards).
 * Emits events to registered callbacks (`fen`, `state`, `battery`, `response`, `error`).
 */
export class ChessnutMoveDriver {
  /**
   * @param {Object} [options]
   * @param {Object} [options.bluetooth] - Optional `navigator.bluetooth` injection for tests
   * @param {number} [options.minWriteIntervalMs=200] - Minimum interval between BLE writes
   */
  constructor(options = {}) {
    this._bluetooth = options.bluetooth || (typeof navigator !== 'undefined' ? navigator.bluetooth : null);
    this._minWriteIntervalMs = typeof options.minWriteIntervalMs === 'number'
      ? options.minWriteIntervalMs
      : CHESSNUT_BLE.MIN_WRITE_INTERVAL_MS;
    this._minControlWriteIntervalMs = typeof options.minWriteIntervalMs === 'number'
      ? options.minWriteIntervalMs
      : CHESSNUT_BLE.MIN_CONTROL_WRITE_INTERVAL_MS;

    this.device = null;
    this.server = null;
    this.profile = 'move';
    this.state = 'disconnected'; // 'disconnected' | 'connecting' | 'connected'
    this.flipped = false;
    this.lastPlacement = null;
    this.fenPacketCount = 0;
    this.realtimeAckReceived = false;
    this.battery = null; // { percentage, isCharging }

    this._fenNotifyChar = null;
    this._opsWriteChar = null;
    this._opsNotifyChar = null;

    this._listeners = {
      fen: new Set(),
      state: new Set(),
      battery: new Set(),
      response: new Set(),
      error: new Set()
    };

    // Serialized FIFO write queue enforcing safe pacing between BLE writes
    this._writeChain = Promise.resolve();
    this._lastWriteTimestamp = 0;
    this._lastWriteWasControl = false;
    this._hasActiveLeds = false;
    this._batteryPollTimer = null;

    this._boundOnDisconnected = this._handleGattDisconnected.bind(this);
    this._boundOnFenValue = this._handleFenCharacteristicChanged.bind(this);
    this._boundOnOpsValue = this._handleOpsCharacteristicChanged.bind(this);
  }

  /**
   * Returns true if Web Bluetooth is available in the current browser context.
   * @returns {boolean}
   */
  static isSupported() {
    return typeof navigator !== 'undefined' && Boolean(navigator.bluetooth && typeof navigator.bluetooth.requestDevice === 'function');
  }

  isSupported() {
    return Boolean(this._bluetooth && typeof this._bluetooth.requestDevice === 'function');
  }

  isConnected() {
    return this.state === 'connected' && Boolean(this.server && this.server.connected);
  }

  isMoveProfile() {
    return this.profile === 'move';
  }

  /**
   * Subscribes to a driver event (`'fen' | 'state' | 'battery' | 'response' | 'error'`).
   * @param {string} event
   * @param {Function} handler
   * @returns {Function} Unsubscribe function
   */
  on(event, handler) {
    const bucket = this._listeners[event];
    if (!bucket || typeof handler !== 'function') return () => {};
    bucket.add(handler);
    return () => bucket.delete(handler);
  }

  _emit(event, payload) {
    const bucket = this._listeners[event];
    if (!bucket) return;
    for (const fn of bucket) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[ChessnutMoveDriver] Listener error on '${event}':`, err);
      }
    }
  }

  _setState(nextState) {
    if (this.state === nextState) return;
    this.state = nextState;
    this._emit('state', {
      state: this.state,
      deviceName: this.device ? (this.device.name || 'Chessnut Board') : null,
      profile: this.profile,
      flipped: this.flipped,
      battery: this.battery
    });
  }

  /**
   * Sets whether the physical board is rotated 180 degrees relative to standard orientation.
   * Immediately re-emits the current logical placement if known.
   * @param {boolean} flipped
   */
  setFlipped(flipped) {
    const next = Boolean(flipped);
    if (this.flipped === next) return;
    // Rotate stored lastPlacement so logical frame stays consistent immediately
    if (this.lastPlacement) {
      try {
        this.lastPlacement = rotatePlacement180(this.lastPlacement);
      } catch (_) {}
    }
    this.flipped = next;
    this._emit('state', {
      state: this.state,
      deviceName: this.device ? (this.device.name || 'Chessnut Board') : null,
      profile: this.profile,
      flipped: this.flipped,
      battery: this.battery
    });
  }

  /**
   * Prompts the user to select a Chessnut board via Web Bluetooth, connects to GATT,
   * enables FEN + response notifications, and activates real-time FEN reporting (`0x21 0x01 0x00`).
   * @returns {Promise<{ deviceName: string, profile: 'move'|'classic' }>}
   */
  async connect() {
    if (!this.isSupported()) {
      const err = new Error('Web Bluetooth is not supported in this browser.');
      err.code = 'BLUETOOTH_UNSUPPORTED';
      throw err;
    }

    if (this.isConnected()) {
      return {
        deviceName: this.device?.name || 'Chessnut Move',
        profile: this.profile
      };
    }

    this._setState('connecting');

    try {
      const device = await this._bluetooth.requestDevice({
        filters: [{ namePrefix: CHESSNUT_BLE.DEVICE_NAME_PREFIX }],
        optionalServices: [
          CHESSNUT_BLE.FEN_SERVICE_UUID,
          CHESSNUT_BLE.OPS_SERVICE_UUID
        ]
      });

      this._cleanupDeviceListeners();
      this.device = device;
      this.profile = detectBoardProfile(device.name);
      this.device.addEventListener('gattserverdisconnected', this._boundOnDisconnected);

      const server = await device.gatt.connect();
      this.server = server;

      // Discover GATT services and characteristics sequentially (prevents Web Bluetooth
      // "GATT operation already in progress" race conditions on macOS/Windows/iOS stacks)
      const fenService = await server.getPrimaryService(CHESSNUT_BLE.FEN_SERVICE_UUID);
      const fenNotifyChar = await fenService.getCharacteristic(CHESSNUT_BLE.FEN_NOTIFY_CHAR_UUID);

      const opsService = await server.getPrimaryService(CHESSNUT_BLE.OPS_SERVICE_UUID);
      const opsWriteChar = await opsService.getCharacteristic(CHESSNUT_BLE.OPS_WRITE_CHAR_UUID);
      const opsNotifyChar = await opsService.getCharacteristic(CHESSNUT_BLE.OPS_NOTIFY_CHAR_UUID);

      this._fenNotifyChar = fenNotifyChar;
      this._opsWriteChar = opsWriteChar;
      this._opsNotifyChar = opsNotifyChar;

      fenNotifyChar.addEventListener('characteristicvaluechanged', this._boundOnFenValue);
      opsNotifyChar.addEventListener('characteristicvaluechanged', this._boundOnOpsValue);

      // Protocol-required startup order (verified in chessnut-move-rs):
      // 1. Subscribe to real-time position notifications (1b7e8262)
      // 2. Write [0x21, 0x01, 0x00] WITH GATT response to enable real-time updates
      // 3. Subscribe to command response notifications (1b7e8273)
      await fenNotifyChar.startNotifications();
      this._setState('connected');

      await this.enableRealtimeReporting();
      await opsNotifyChar.startNotifications();

      // Request initial battery status non-blockingly and poll every 60s
      this.requestBatteryStatus().catch(() => {});
      this._startBatteryPolling();

      return {
        deviceName: device.name || 'Chessnut Move',
        profile: this.profile
      };
    } catch (err) {
      this._cleanupConnectionState();
      this._setState('disconnected');
      // User cancellation of the browser picker has name === 'NotFoundError'
      if (err && err.name !== 'NotFoundError') {
        this._emit('error', err);
      }
      throw err;
    }
  }

  /**
   * Cleanly disconnects from the Chessnut GATT server and clears notifications.
   */
  async disconnect() {
    this._stopBatteryPolling();
    const activeServer = this.server;
    this._cleanupConnectionState();
    this._setState('disconnected');

    if (activeServer && activeServer.connected) {
      try {
        activeServer.disconnect();
      } catch (_) {}
    }
  }

  /**
   * Sends `[0x21, 0x01, 0x00]` using GATT Write-With-Response to enable real-time FEN reporting.
   */
  async enableRealtimeReporting() {
    return this._enqueueWrite(new Uint8Array(CHESSNUT_BLE.ENABLE_REALTIME_CMD), { withResponse: true });
  }

  /**
   * Commands the Chessnut Move's robotic pieces to form `fen`.
   * Accounts for `this.flipped` when rotated 180 degrees.
   * Defaults to `force = false` (`0x01`, `AutoMoveMode::Normal`) so user piece movement
   * immediately stops auto-move and resumes real-time position notifications.
   * @param {string} fen - Target FEN string (full or placement-only)
   * @param {boolean} [force=false] - Verified protocol flag (`true` -> `0x00` Force, `false` -> `0x01` Normal)
   */
  async setAutoMove(fen, force = false) {
    if (!this.isConnected()) {
      throw new Error('Chessnut board is not connected.');
    }
    if (!this.isMoveProfile()) {
      return false;
    }
    const logicalPlacement = extractPlacement(fen);
    const physicalPlacement = this.flipped ? rotatePlacement180(logicalPlacement) : logicalPlacement;
    const cmd = buildMoveAutoMoveCommand(physicalPlacement, force);
    await this._enqueueWrite(cmd, { withResponse: false });
    return true;
  }

  /**
   * Immediately stops active robotic movement on the Chessnut Move.
   */
  async stopAutoMove() {
    if (!this.isConnected() || !this.isMoveProfile()) {
      return false;
    }
    const cmd = buildMoveStopAutoMoveCommand();
    await this._enqueueWrite(cmd, { withResponse: false });
    return true;
  }

  /**
   * Lights specific algebraic squares with colors (`LED_COLOR.RED`, `GREEN`, `BLUE`).
   * Accounts for `this.flipped` when rotated 180 degrees.
   * @param {Record<string, number>} squareColors - Map of algebraic square (`"e4"`) -> `LED_COLOR`
   */
  async setSquareLeds(squareColors = {}) {
    if (!this.isConnected()) return false;

    let hasAnyLit = false;
    const matrix = Array.from({ length: 8 }, () => Array(8).fill(LED_COLOR.OFF));
    for (const [sq, color] of Object.entries(squareColors)) {
      if (!color || color === LED_COLOR.OFF) continue;
      const coords = squareToGridCoords(sq);
      if (!coords) continue;
      const r = this.flipped ? 7 - coords.row : coords.row;
      const f = this.flipped ? 7 - coords.file : coords.file;
      matrix[r][f] = color;
      hasAnyLit = true;
    }

    // Skip redundant 34-byte all-off BLE write when LEDs are already off
    if (!hasAnyLit && !this._hasActiveLeds) {
      return true;
    }

    const cmd = this.isMoveProfile()
      ? buildMoveLedCommand(matrix)
      : buildClassicLedCommand(matrix);

    this._hasActiveLeds = hasAnyLit;
    await this._enqueueWrite(cmd, { withResponse: false });
    return true;
  }

  /**
   * Turns all 64 square LEDs off.
   */
  async clearLeds() {
    return this.setSquareLeds({});
  }

  /**
   * Queries current board battery status (`0x41 0x01 0x0C` on Move, `0x29 0x01 0x00` on Classic)
   * using GATT Write-With-Response.
   */
  async requestBatteryStatus() {
    if (!this.isConnected()) return null;
    const cmd = this.isMoveProfile()
      ? new Uint8Array(CHESSNUT_BLE.MOVE_BATTERY_CMD)
      : new Uint8Array(CHESSNUT_BLE.CLASSIC_BATTERY_CMD);
    await this._enqueueWrite(cmd, { withResponse: true });
    return this.battery;
  }

  /**
   * Queries 34-piece battery & coordinate status on Chessnut Move (`0x41 0x01 0x0B`)
   * using GATT Write-With-Response.
   */
  async requestPieceStatus() {
    if (!this.isConnected() || !this.isMoveProfile()) return false;
    await this._enqueueWrite(new Uint8Array(CHESSNUT_BLE.MOVE_PIECE_STATUS_CMD), { withResponse: true });
    return true;
  }

  async _performCharacteristicWrite(ch, payload, withResponse = false) {
    const props = ch.properties || {};
    if (withResponse) {
      if (typeof ch.writeValueWithResponse === 'function' && props.write !== false) {
        await ch.writeValueWithResponse(payload);
        return;
      }
      if (typeof ch.writeValue === 'function') {
        await ch.writeValue(payload);
        return;
      }
      if (typeof ch.writeValueWithoutResponse === 'function') {
        await ch.writeValueWithoutResponse(payload);
        return;
      }
    } else {
      if (props.writeWithoutResponse && typeof ch.writeValueWithoutResponse === 'function') {
        await ch.writeValueWithoutResponse(payload);
        return;
      }
      if (typeof ch.writeValueWithResponse === 'function') {
        await ch.writeValueWithResponse(payload);
        return;
      }
      if (typeof ch.writeValue === 'function') {
        await ch.writeValue(payload);
        return;
      }
    }
    throw new Error('BLE characteristic does not expose a supported write method.');
  }

  _enqueueWrite(bytes, options = {}) {
    const payload = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const withResponse = Boolean(options.withResponse);
    const run = async () => {
      if (!this.isConnected() || !this._opsWriteChar) {
        throw new Error('Cannot write BLE command while disconnected.');
      }
      const now = Date.now();
      const elapsed = now - this._lastWriteTimestamp;
      const requiredGap = this._lastWriteWasControl
        ? this._minControlWriteIntervalMs
        : this._minWriteIntervalMs;
      if (elapsed < requiredGap) {
        await new Promise(resolve => setTimeout(resolve, requiredGap - elapsed));
      }
      if (!this.isConnected() || !this._opsWriteChar) {
        throw new Error('BLE disconnected before command write completed.');
      }
      this._lastWriteTimestamp = Date.now();
      this._lastWriteWasControl = withResponse;
      await this._performCharacteristicWrite(this._opsWriteChar, payload, withResponse);
    };

    const task = this._writeChain.then(run, run);
    // Keep internal chain alive even if an individual caller's promise rejects
    this._writeChain = task.catch(() => {});
    return task;
  }

  _ingestPlacementPacket(bytes) {
    try {
      const rawPlacement = decodePlacementFromPacket(bytes);
      const logicalPlacement = this.flipped ? rotatePlacement180(rawPlacement) : rawPlacement;
      const isFirstPacket = this.fenPacketCount === 0;
      this.fenPacketCount += 1;
      this.lastPlacement = logicalPlacement;
      this._emit('fen', {
        placement: logicalPlacement,
        rawPlacement,
        rawBytes: bytes
      });
      if (isFirstPacket) {
        this._emit('state', {
          state: this.state,
          deviceName: this.device ? (this.device.name || 'Chessnut Board') : null,
          profile: this.profile,
          flipped: this.flipped,
          battery: this.battery,
          fenPacketCount: this.fenPacketCount
        });
      }
    } catch (err) {
      console.warn('[ChessnutMoveDriver] Ignored malformed FEN packet:', err?.message || err);
    }
  }

  _handleFenCharacteristicChanged(event) {
    const dv = event?.target?.value;
    if (!dv) return;
    const bytes = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
    this._ingestPlacementPacket(bytes);
  }

  _handleOpsCharacteristicChanged(event) {
    const dv = event?.target?.value;
    if (!dv) return;
    const bytes = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);

    // Undocumented [0x23, 0x01, 0x00] acknowledgement for enable_realtime_updates
    if (bytes.length >= 1 && bytes[0] === CHESSNUT_BLE.REALTIME_ACK_HEADER) {
      this.realtimeAckReceived = true;
      this._emit('response', { bytes, realtimeAck: true, battery: null, pieceStatus: null });
      return;
    }

    // Fallback: some firmware revisions can emit 0x01 placement frames on 1b7e8273
    if (bytes.length >= 34 && bytes[0] === 0x01) {
      this._ingestPlacementPacket(bytes);
      return;
    }

    const battery = parseBatteryResponse(this.profile, bytes);
    if (battery) {
      this.battery = battery;
      this._emit('battery', battery);
      this._emit('state', {
        state: this.state,
        deviceName: this.device ? (this.device.name || 'Chessnut Board') : null,
        profile: this.profile,
        flipped: this.flipped,
        battery: this.battery,
        fenPacketCount: this.fenPacketCount
      });
    }

    const pieceStatus = parseMovePieceStatusResponse(bytes);
    this._emit('response', { bytes, battery, pieceStatus });
  }

  _handleGattDisconnected() {
    this._stopBatteryPolling();
    this._cleanupConnectionState();
    this._setState('disconnected');
  }

  _startBatteryPolling() {
    this._stopBatteryPolling();
    this._batteryPollTimer = setInterval(() => {
      if (this.isConnected()) {
        this.requestBatteryStatus().catch(() => {});
      }
    }, 60000);
  }

  _stopBatteryPolling() {
    if (this._batteryPollTimer) {
      clearInterval(this._batteryPollTimer);
      this._batteryPollTimer = null;
    }
  }

  _cleanupDeviceListeners() {
    if (this.device) {
      try {
        this.device.removeEventListener('gattserverdisconnected', this._boundOnDisconnected);
      } catch (_) {}
    }
  }

  _cleanupConnectionState() {
    if (this._fenNotifyChar) {
      try {
        this._fenNotifyChar.removeEventListener('characteristicvaluechanged', this._boundOnFenValue);
      } catch (_) {}
      this._fenNotifyChar = null;
    }
    if (this._opsNotifyChar) {
      try {
        this._opsNotifyChar.removeEventListener('characteristicvaluechanged', this._boundOnOpsValue);
      } catch (_) {}
      this._opsNotifyChar = null;
    }
    this._opsWriteChar = null;
    this._cleanupDeviceListeners();
    this.server = null;
    this.lastPlacement = null;
    this.fenPacketCount = 0;
    this.realtimeAckReceived = false;
    this._hasActiveLeds = false;
    this.battery = null;
  }
}

export const chessnutMoveDriver = new ChessnutMoveDriver();
