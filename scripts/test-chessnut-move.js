/**
 * ============================================================
 * AUTOMATED TEST SUITE: CHESSNUT MOVE WEB BLUETOOTH & SYNC
 * ============================================================
 * Verifies:
 * 1. Verified BLE UUIDs, FEN nibble codec, setAutoMove/stopAutoMove,
 *    RGB & monochrome LEDs, battery & 34-piece status telemetry.
 * 2. Mock Web Bluetooth GATT handshake, 180° physical flip, and
 *    gattserverdisconnected cleanup.
 * 3. BoardSyncController legal move placement matching (normal,
 *    captures, castling, en passant, promotions + pawn-on-8th-rank),
 *    debounced physical move detection, isSyncing motion lock +
 *    safety timeout fallback, and wrong-move piece return.
 * 4. Protocol documentation & minimalist Bluetooth UI integration.
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { Chess } from 'chess.js';

import {
  CHESSNUT_BLE,
  LED_COLOR,
  extractPlacement,
  placementToGrid,
  gridToPlacement,
  rotatePlacement180,
  decodePlacementFromPacket,
  encodePlacementToBytes,
  buildMoveAutoMoveCommand,
  buildMoveStopAutoMoveCommand,
  buildMoveLedCommand,
  buildClassicLedCommand,
  parseBatteryResponse,
  parseMovePieceStatusResponse,
  detectBoardProfile,
  ChessnutMoveDriver
} from '../src/hardware/chessnut-move.js';

import {
  matchLegalMoveByPlacement,
  detectIllegalSinglePieceMove,
  BoardSyncController
} from '../src/hardware/board-sync-controller.js';

let totalTests = 0;
let passedTests = 0;

async function test(name, fn) {
  totalTests++;
  try {
    await fn();
    passedTests++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    Error: ${err.message}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildMockFenPacket(fen, totalBytes = 38) {
  const boardBytes = encodePlacementToBytes(fen);
  const pkt = new Uint8Array(totalBytes);
  pkt[0] = 0x01;
  pkt[1] = 0x24;
  pkt.set(boardBytes, 2);
  return pkt;
}

class MockCharacteristic {
  constructor(uuid) {
    this.uuid = uuid;
    this.properties = { write: true, writeWithoutResponse: true, notify: true };
    this.notificationsStarted = false;
    this.writes = [];
    this.writeLog = []; // { bytes, mode: 'withResponse' | 'withoutResponse' | 'legacy' }
    this.value = null;
    this._listeners = new Set();
  }

  async startNotifications() {
    this.notificationsStarted = true;
    return this;
  }

  async stopNotifications() {
    this.notificationsStarted = false;
    return this;
  }

  addEventListener(evt, fn) {
    if (evt === 'characteristicvaluechanged') {
      this._listeners.add(fn);
    }
  }

  removeEventListener(evt, fn) {
    if (evt === 'characteristicvaluechanged') {
      this._listeners.delete(fn);
    }
  }

  async writeValueWithResponse(uint8) {
    const copy = new Uint8Array(uint8);
    this.writes.push(copy);
    this.writeLog.push({ bytes: copy, mode: 'withResponse' });
  }

  async writeValueWithoutResponse(uint8) {
    const copy = new Uint8Array(uint8);
    this.writes.push(copy);
    this.writeLog.push({ bytes: copy, mode: 'withoutResponse' });
  }

  async writeValue(uint8) {
    const copy = new Uint8Array(uint8);
    this.writes.push(copy);
    this.writeLog.push({ bytes: copy, mode: 'legacy' });
  }

  emitNotification(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    this.value = new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
    for (const fn of this._listeners) {
      fn({ target: this });
    }
  }
}

function createMockBluetoothEnvironment(deviceName = 'Chessnut Move') {
  const fenNotifyChar = new MockCharacteristic(CHESSNUT_BLE.FEN_NOTIFY_CHAR_UUID);
  const opsWriteChar = new MockCharacteristic(CHESSNUT_BLE.OPS_WRITE_CHAR_UUID);
  const opsNotifyChar = new MockCharacteristic(CHESSNUT_BLE.OPS_NOTIFY_CHAR_UUID);

  const disconnectListeners = new Set();
  let lastRequestOptions = null;

  const gatt = {
    connected: false,
    async connect() {
      this.connected = true;
      return this;
    },
    disconnect() {
      this.connected = false;
      for (const fn of disconnectListeners) fn();
    },
    async getPrimaryService(uuid) {
      if (uuid === CHESSNUT_BLE.FEN_SERVICE_UUID) {
        return {
          async getCharacteristic(cUuid) {
            if (cUuid === CHESSNUT_BLE.FEN_NOTIFY_CHAR_UUID) return fenNotifyChar;
            throw new Error(`Unknown FEN characteristic ${cUuid}`);
          }
        };
      }
      if (uuid === CHESSNUT_BLE.OPS_SERVICE_UUID) {
        return {
          async getCharacteristic(cUuid) {
            if (cUuid === CHESSNUT_BLE.OPS_WRITE_CHAR_UUID) return opsWriteChar;
            if (cUuid === CHESSNUT_BLE.OPS_NOTIFY_CHAR_UUID) return opsNotifyChar;
            throw new Error(`Unknown OPS characteristic ${cUuid}`);
          }
        };
      }
      throw new Error(`Unknown service ${uuid}`);
    }
  };

  const device = {
    name: deviceName,
    gatt,
    addEventListener(evt, fn) {
      if (evt === 'gattserverdisconnected') disconnectListeners.add(fn);
    },
    removeEventListener(evt, fn) {
      if (evt === 'gattserverdisconnected') disconnectListeners.delete(fn);
    },
    simulateUnexpectedDisconnect() {
      gatt.connected = false;
      for (const fn of disconnectListeners) fn();
    }
  };

  const bluetooth = {
    async requestDevice(options) {
      lastRequestOptions = options;
      return device;
    }
  };

  return {
    bluetooth,
    device,
    fenNotifyChar,
    opsWriteChar,
    opsNotifyChar,
    getLastRequestOptions: () => lastRequestOptions
  };
}

console.log('--- Starting Chessnut Move Web Bluetooth & Board Sync Test Suite ---');

// ==========================================
// 1. Verified Protocol Codec Tests
// ==========================================
console.log('\n[1. Verified EasyLink BLE Protocol & Codec]');

await test('BLE UUIDs and device filter match verified Chessnut specification', () => {
  assert.strictEqual(CHESSNUT_BLE.DEVICE_NAME_PREFIX, 'Chessnut');
  assert.strictEqual(CHESSNUT_BLE.FEN_SERVICE_UUID, '1b7e8261-2877-41c3-b46e-cf057c562023');
  assert.strictEqual(CHESSNUT_BLE.FEN_NOTIFY_CHAR_UUID, '1b7e8262-2877-41c3-b46e-cf057c562023');
  assert.strictEqual(CHESSNUT_BLE.OPS_SERVICE_UUID, '1b7e8271-2877-41c3-b46e-cf057c562023');
  assert.strictEqual(CHESSNUT_BLE.OPS_WRITE_CHAR_UUID, '1b7e8272-2877-41c3-b46e-cf057c562023');
  assert.strictEqual(CHESSNUT_BLE.OPS_NOTIFY_CHAR_UUID, '1b7e8273-2877-41c3-b46e-cf057c562023');
  assert.deepStrictEqual(Array.from(CHESSNUT_BLE.ENABLE_REALTIME_CMD), [0x21, 0x01, 0x00]);
});

await test('FEN placement encode/decode round-trips starting position and Italian Game (36 & 38 byte packets)', () => {
  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const italianFen = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';

  const pkt36 = buildMockFenPacket(startFen, 36);
  const pkt38 = buildMockFenPacket(italianFen, 38);

  assert.strictEqual(decodePlacementFromPacket(pkt36), extractPlacement(startFen));
  assert.strictEqual(decodePlacementFromPacket(pkt38), extractPlacement(italianFen));
});

await test('Nibble ordering places h8 in low nibble and g8 in high nibble of board byte 0', () => {
  // Starting position Rank 8: r(a8) n(b8) b(c8) q(d8) k(e8) b(f8) n(g8) r(h8)
  // h8 = black rook ('r' = 8) -> low nibble 0x08; g8 = black knight ('n' = 5) -> high nibble 0x50 => byte 0 = 0x58
  const bytes = encodePlacementToBytes('start');
  assert.strictEqual(bytes.length, 32);
  assert.strictEqual(bytes[0], 0x58);
});

await test('setAutoMove command uses inverted force byte (force=true -> 0x00, force=false -> 0x01)', () => {
  const forcedCmd = buildMoveAutoMoveCommand('start', true);
  const unforcedCmd = buildMoveAutoMoveCommand('start', false);

  assert.strictEqual(forcedCmd.length, 35);
  assert.strictEqual(forcedCmd[0], 0x42);
  assert.strictEqual(forcedCmd[1], 0x21);
  assert.strictEqual(forcedCmd[34], 0x00);
  assert.strictEqual(unforcedCmd[34], 0x01);

  // Embedded 32-byte placement decodes back cleanly
  const fakeNotify = new Uint8Array(34);
  fakeNotify.set(forcedCmd.slice(2, 34), 2);
  assert.strictEqual(decodePlacementFromPacket(fakeNotify), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
});

await test('stopAutoMove command is 35 bytes [0x42, 0x21, ...33 zeros...]', () => {
  const stopCmd = buildMoveStopAutoMoveCommand();
  assert.strictEqual(stopCmd.length, 35);
  assert.strictEqual(stopCmd[0], 0x42);
  assert.strictEqual(stopCmd[1], 0x21);
  assert.ok(stopCmd.slice(2).every((b) => b === 0x00));
});

await test('Move RGB LED command matches verified EasyLink test vector (h8=red, g8=green -> 0x21)', () => {
  const matrix = Array.from({ length: 8 }, () => Array(8).fill(LED_COLOR.OFF));
  matrix[0][7] = LED_COLOR.RED;   // h8 -> protocolColumn 0 -> low nibble (0x01)
  matrix[0][6] = LED_COLOR.GREEN; // g8 -> protocolColumn 1 -> high nibble (0x20)

  const cmd = buildMoveLedCommand(matrix);
  assert.strictEqual(cmd.length, 34);
  assert.strictEqual(cmd[0], 0x43);
  assert.strictEqual(cmd[1], 0x20);
  assert.strictEqual(cmd[2], 0x21);

  const classicCmd = buildClassicLedCommand(matrix);
  assert.strictEqual(classicCmd.length, 10);
  assert.strictEqual(classicCmd[0], 0x0A);
  assert.strictEqual(classicCmd[1], 0x08);
  assert.strictEqual(classicCmd[2], 0b00000011);
});

await test('Battery and 34-piece telemetry parsers decode Move and Classic payloads', () => {
  const moveBat = parseBatteryResponse('move', new Uint8Array([0x41, 0x03, 0x0C, 0x01, 91]));
  assert.deepStrictEqual(moveBat, { percentage: 91, isCharging: true });

  const classicBat = parseBatteryResponse('classic', new Uint8Array([0x2A, 0x02, 0x80 | 64, 0x00]));
  assert.deepStrictEqual(classicBat, { percentage: 64, isCharging: true });

  const piecePayload = new Uint8Array(3 + 34 * 4);
  piecePayload[0] = 0x41;
  piecePayload[1] = 0x89;
  piecePayload[2] = 0x0B;
  piecePayload[3] = 7;  // identityCode
  piecePayload[4] = 4;  // x
  piecePayload[5] = 1;  // y
  piecePayload[6] = 98; // battery %
  const pieces = parseMovePieceStatusResponse(piecePayload);
  assert.strictEqual(pieces.length, 34);
  assert.strictEqual(pieces[0].piece, 'P');
  assert.strictEqual(pieces[0].batteryPercentage, 98);
  assert.strictEqual(pieces[33].piece, 'k');
});

await test('180-degree placement rotation is an exact involution', () => {
  const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
  const rotated = rotatePlacement180(fen);
  assert.strictEqual(rotated, 'RNBKQBNR/PPP1PPPP/8/3P4/8/8/pppppppp/rnbkqbnr');
  assert.strictEqual(rotatePlacement180(rotated), fen);
  assert.strictEqual(detectBoardProfile('Chessnut Move'), 'move');
  assert.strictEqual(detectBoardProfile('Chessnut Air'), 'classic');
});

// ==========================================
// 2. Mock Web Bluetooth GATT Driver Lifecycle
// ==========================================
console.log('\n[2. Web Bluetooth Driver Connection, Flip & Disconnect]');

await test('Driver connects via namePrefix Chessnut, enables real-time FEN, decodes packets & cleans up on disconnect', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({
    bluetooth: env.bluetooth,
    minWriteIntervalMs: 5
  });

  const observedStates = [];
  const observedFens = [];
  let observedBattery = null;

  driver.on('state', (s) => observedStates.push(s.state));
  driver.on('fen', (f) => observedFens.push(f.placement));
  driver.on('battery', (b) => { observedBattery = b; });

  const info = await driver.connect();
  assert.strictEqual(info.deviceName, 'Chessnut Move');
  assert.strictEqual(info.profile, 'move');
  assert.strictEqual(driver.isConnected(), true);
  assert.deepStrictEqual(observedStates, ['connecting', 'connected']);

  const reqOpts = env.getLastRequestOptions();
  assert.deepStrictEqual(reqOpts.filters, [{ namePrefix: 'Chessnut' }]);
  assert.ok(reqOpts.optionalServices.includes(CHESSNUT_BLE.FEN_SERVICE_UUID));
  assert.ok(reqOpts.optionalServices.includes(CHESSNUT_BLE.OPS_SERVICE_UUID));

  // Verify real-time reporting handshake [0x21, 0x01, 0x00] and paced Move battery request [0x41, 0x01, 0x0C]
  // BOTH must use GATT Write-With-Response even when writeWithoutResponse is advertised!
  await sleep(15);
  assert.deepStrictEqual(Array.from(env.opsWriteChar.writes[0]), [0x21, 0x01, 0x00]);
  assert.strictEqual(env.opsWriteChar.writeLog[0].mode, 'withResponse');
  assert.deepStrictEqual(Array.from(env.opsWriteChar.writes[1]), [0x41, 0x01, 0x0C]);
  assert.strictEqual(env.opsWriteChar.writeLog[1].mode, 'withResponse');

  // Simulate undocumented [0x23, 0x01, 0x00] realtime-enable acknowledgement + battery notification
  env.opsNotifyChar.emitNotification([0x23, 0x01, 0x00]);
  assert.strictEqual(driver.realtimeAckReceived, true);
  env.opsNotifyChar.emitNotification([0x41, 0x03, 0x0C, 0x00, 88]);
  assert.deepStrictEqual(observedBattery, { percentage: 88, isCharging: false });

  // Simulate FEN notification after 1. e4
  const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(afterE4, 38));
  assert.strictEqual(observedFens[0], afterE4);

  // Test 180-degree physical board flip on setAutoMove (must use WriteWithoutResponse & Normal mode 0x01 by default)
  driver.setFlipped(true);
  await driver.setAutoMove(afterE4);
  const lastLog = env.opsWriteChar.writeLog[env.opsWriteChar.writeLog.length - 1];
  assert.strictEqual(lastLog.mode, 'withoutResponse');
  assert.strictEqual(lastLog.bytes[34], 0x01);
  const decodedPhysicalTarget = decodePlacementFromPacket(new Uint8Array([0, 0, ...lastLog.bytes.slice(2, 34)]));
  assert.strictEqual(decodedPhysicalTarget, rotatePlacement180(afterE4));

  // Simulate unexpected GATT disconnect
  env.device.simulateUnexpectedDisconnect();
  assert.strictEqual(driver.isConnected(), false);
  assert.strictEqual(driver.state, 'disconnected');
});

// ==========================================
// 3. BoardSyncController Move Detection & Motion Lock
// ==========================================
console.log('\n[3. Physical Move Matching, Debounce, Motion Lock & Wrong-Move Return]');

await test('matchLegalMoveByPlacement detects normal moves, captures, castling, en passant & physical pawn promotion', () => {
  const g1 = new Chess();
  const e4Match = matchLegalMoveByPlacement(g1.fen(), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR');
  assert.strictEqual(e4Match.san, 'e4');

  // Kingside castling
  const castleFen = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
  const castleMatch = matchLegalMoveByPlacement(castleFen, 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1');
  assert.strictEqual(castleMatch.san, 'O-O');

  // En passant
  const epFen = 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3';
  const epMatch = matchLegalMoveByPlacement(epFen, 'rnbqkbnr/ppp1p1pp/5P2/3p4/8/8/PPPP1PPP/RNBQKBNR');
  assert.strictEqual(epMatch.san, 'exf6');

  // Physical pawn pushed to 8th rank before swapping physical piece for Queen
  const promoFen = '4k3/P7/8/8/8/8/8/4K3 w - - 0 1';
  const unswappedPawnPlacement = 'P3k3/8/8/8/8/8/8/4K3';
  const promoMatch = matchLegalMoveByPlacement(promoFen, unswappedPawnPlacement, 'q');
  assert.strictEqual(promoMatch.san, 'a8=Q+');
});

await test('Debounced physical move detection ignores intermediate lifted states and commits settled move', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({
    driver,
    debounceMs: 40,
    arrivalSettleMs: 20,
    syncTimeoutMs: 200,
    wrongMoveRevertDelayMs: 35
  });

  const committedMoves = [];
  const mockTrainer = {
    game: new Chess(),
    currentLine: { moves: [{ san: 'e4', color: 'w' }, { san: 'e5', color: 'b' }] },
    moveIndex: 0,
    isBlackAnimating: false,
    getPlayerColor: () => 'white',
    handlePhysicalBoardMove(from, to, promo) {
      committedMoves.push({ from, to, promo });
      this.game.move({ from, to, promotion: promo });
      this.moveIndex += 1;
    }
  };

  sync.attachTrainer(mockTrainer);
  await driver.connect();

  // 1. Intermediate state: user lifts e2 pawn (e2 empty, e4 still empty -> illegal placement)
  const liftedE2 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR';
  // 2. Intermediate slide through e3 before debounce expires
  const slidingE3 = 'rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR';
  // 3. Settled placement on e4
  const settledE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';

  env.fenNotifyChar.emitNotification(buildMockFenPacket(liftedE2));
  await sleep(12);
  env.fenNotifyChar.emitNotification(buildMockFenPacket(slidingE3));
  await sleep(12);
  env.fenNotifyChar.emitNotification(buildMockFenPacket(settledE4));

  await sleep(75);
  assert.strictEqual(committedMoves.length, 1);
  assert.deepStrictEqual(committedMoves[0], { from: 'e2', to: 'e4', promo: 'q' });

  await sync.disconnect();
});

await test('Sync guards ignore stale pre-sync & transient opponent frames, while detecting real-hardware White & Black human moves without synthetic arrival packets', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({
    driver,
    debounceMs: 30,
    arrivalSettleMs: 20,
    syncTimeoutMs: 140,
    fullResetTimeoutMs: 180
  });

  const committed = [];
  const mockTrainer = {
    game: new Chess(),
    currentLine: {
      moves: [
        { san: 'e4', color: 'w' },
        { san: 'e5', color: 'b' },
        { san: 'Nf3', color: 'w' }
      ]
    },
    moveIndex: 0,
    isBlackAnimating: false,
    playerColor: 'white',
    getPlayerColor() { return this.playerColor; },
    handlePhysicalBoardMove(from, to, promo) {
      committed.push({ side: this.playerColor, from, to, promo });
      this.game.move({ from, to, promotion: promo });
      this.moveIndex += 1;
    }
  };
  sync.attachTrainer(mockTrainer);
  await driver.connect();

  // 1. WHITE TURN AT LINE START: syncToFen('start') runs, board emits NO post-auto-move start packet,
  //    user immediately grabs e2 and plays 1. e4 while isSyncing is still true!
  await sync.syncToFen(mockTrainer.game.fen(), { force: true, reason: 'line-start' });
  assert.strictEqual(sync.isSyncing, true);

  const after1e4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(after1e4));
  await sleep(55);
  assert.strictEqual(committed.length, 1);
  assert.deepStrictEqual(committed[0], { side: 'white', from: 'e2', to: 'e4', promo: 'q' });
  assert.strictEqual(sync.isSyncing, false);

  // 2. Opponent plays 1... e5 automatically; transient e6 frame + stale pre-sync 1. e4 frame must NOT trigger moves
  mockTrainer.game.move('e5');
  mockTrainer.moveIndex = 2;
  await sync.syncToFen(mockTrainer.game.fen(), { reason: 'opponent-move' });
  assert.strictEqual(sync.isSyncing, true);

  // Stale pre-sync frame (after1e4) arrives before robot moves -> ignored
  env.fenNotifyChar.emitNotification(buildMockFenPacket(after1e4));
  await sleep(45);
  assert.strictEqual(committed.length, 1);

  // Transient opponent pawn passing through e6 -> ignored
  const transientE6 = 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(transientE6));
  await sleep(45);
  assert.strictEqual(committed.length, 1);

  // User plays 2. Nf3 WITHOUT firmware emitting an intermediate 1...e5 arrival packet!
  const after2Nf3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(after2Nf3));
  await sleep(55);
  assert.strictEqual(committed.length, 2);
  assert.deepStrictEqual(committed[1], { side: 'white', from: 'g1', to: 'f3', promo: 'q' });

  // 3. BLACK REPERTOIRE (e.g. Pirc Defense 1. e4 d6): White plays 1. e4 via setAutoMove,
  //    firmware emits NO post-auto-move packet, user physically plays 1... d6 as Black!
  mockTrainer.playerColor = 'black';
  mockTrainer.game = new Chess();
  mockTrainer.currentLine = {
    moves: [
      { san: 'e4', color: 'w' },
      { san: 'd6', color: 'b' }
    ]
  };
  mockTrainer.game.move('e4');
  mockTrainer.moveIndex = 1;
  await sync.syncToFen(mockTrainer.game.fen(), { force: true, reason: 'opponent-move' });
  assert.strictEqual(sync.isSyncing, true);

  const after1e4d6 = 'rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(after1e4d6));
  await sleep(55);
  assert.strictEqual(committed.length, 3);
  assert.deepStrictEqual(committed[2], { side: 'black', from: 'd7', to: 'd6', promo: 'q' });
  assert.strictEqual(sync.isSyncing, false);

  await sync.disconnect();
});

await test('Delta-from-baseline fallback detects legal move with 1 low-battery corner piece & auto-heals 180° orientation', async () => {
  // 1. Missing a8 rook sensor ('1nbqkbnr/...') still detects 1. e4 cleanly via strict square-delta fallback
  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const baselineMissingA8 = '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
  const afterE4MissingA8 = '1nbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
  const deltaMatched = matchLegalMoveByPlacement(startFen, afterE4MissingA8, 'q', baselineMissingA8);
  assert.ok(deltaMatched, 'Must detect e4 even if an unrelated corner piece coil is undetected');
  assert.strictEqual(deltaMatched.san, 'e4');

  // 2. Physical board physically placed 180° rotated without toggling Flip Physical Board auto-heals on first move
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({ driver, debounceMs: 25 });
  const autoFlipCommits = [];
  sync.attachTrainer({
    game: new Chess(),
    currentLine: { moves: [{ san: 'e4', color: 'w' }] },
    moveIndex: 0,
    isBlackAnimating: false,
    getPlayerColor: () => 'white',
    handlePhysicalBoardMove(from, to) {
      autoFlipCommits.push({ from, to });
    }
  });
  await driver.connect();
  assert.strictEqual(driver.flipped, false);

  const upsideDownE4 = rotatePlacement180('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR');
  env.fenNotifyChar.emitNotification(buildMockFenPacket(upsideDownE4));
  await sleep(55);

  assert.strictEqual(driver.flipped, true, 'Driver must auto-align flipped=true when all 32 pieces are rotated 180°');
  assert.deepStrictEqual(autoFlipCommits, [{ from: 'e2', to: 'e4' }]);
  await sync.disconnect();
});

await test('Wrong physical move flashes red LEDs and automatically sends Normal-mode setAutoMove (0x01) to return piece', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({
    driver,
    debounceMs: 25,
    arrivalSettleMs: 20,
    wrongMoveRevertDelayMs: 30
  });

  await driver.connect();
  // Physical board currently has wrong move 1. d4 on the board
  const wrongD4 = 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(wrongD4));

  const writesBefore = env.opsWriteChar.writes.length;
  sync.onWrongPhysicalMove({
    attemptedFrom: 'd2',
    attemptedTo: 'd4',
    expectedFrom: 'e2',
    expectedTo: 'e4',
    revertFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    isBlindStreak: false
  });

  await sleep(75);
  const newWrites = env.opsWriteChar.writes.slice(writesBefore);
  const hasLedCmd = newWrites.some((w) => w[0] === 0x43 && w[1] === 0x20);
  const hasAutoRevertCmd = newWrites.some((w) => w[0] === 0x42 && w[1] === 0x21 && w[34] === 0x01);

  assert.ok(hasLedCmd, 'Must transmit 0x43 0x20 RGB LED feedback on wrong physical move');
  assert.ok(hasAutoRevertCmd, 'Must transmit 0x42 0x21 Normal-mode (0x01) setAutoMove revert command to return misplaced piece');

  await sync.disconnect();
});

await test('Two-tier fast-track debounce commits expected repertoire move rapidly while holding non-expected moves & skipping redundant clearLeds', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({
    driver,
    fastDebounceMs: 20,
    debounceMs: 120
  });

  const commits = [];
  sync.attachTrainer({
    game: new Chess(),
    currentLine: { moves: [{ san: 'e4', color: 'w' }] },
    moveIndex: 0,
    isBlackAnimating: false,
    getPlayerColor: () => 'white',
    handlePhysicalBoardMove(from, to) {
      commits.push({ from, to });
    }
  });

  await driver.connect();
  await sleep(15);

  // Redundant clearLeds when LEDs are already off must emit 0 BLE writes
  const countBeforeClear = env.opsWriteChar.writes.length;
  await driver.clearLeds();
  assert.strictEqual(env.opsWriteChar.writes.length, countBeforeClear, 'Must skip redundant all-off clearLeds packet');

  // Non-expected intermediate square 1. e3 uses slow debounce (120ms), so after 45ms it has NOT committed
  const slidingE3 = 'rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(slidingE3));
  await sleep(45);
  assert.strictEqual(commits.length, 0, 'Intermediate non-expected move must not commit during fast window');

  // Expected move 1. e4 uses fast-track debounce (20ms), committing immediately within 40ms!
  const expectedE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(expectedE4));
  await sleep(40);
  assert.strictEqual(commits.length, 1, 'Expected repertoire move must commit via fast-track debounce');
  assert.deepStrictEqual(commits[0], { from: 'e2', to: 'e4' });

  await sync.disconnect();
});

await test('Periodic 5Hz identical FEN broadcasts do NOT starve wrong-move debounce & single-piece illegal drops trigger return', async () => {
  const env = createMockBluetoothEnvironment('Chessnut Move');
  const driver = new ChessnutMoveDriver({ bluetooth: env.bluetooth, minWriteIntervalMs: 5 });
  const sync = new BoardSyncController({
    driver,
    fastDebounceMs: 20,
    debounceMs: 90,
    illegalConfirmMs: 45,
    wrongMoveRevertDelayMs: 25,
    syncTimeoutMs: 110
  });

  const attempted = [];
  sync.attachTrainer({
    game: new Chess(),
    currentLine: { moves: [{ san: 'e4', color: 'w' }] },
    moveIndex: 0,
    isBlackAnimating: false,
    getPlayerColor: () => 'white',
    handlePhysicalBoardMove(from, to) {
      attempted.push({ from, to });
      // Simulate TrainerView rejecting wrong/illegal move and commanding piece return
      sync.onWrongPhysicalMove({
        attemptedFrom: from,
        attemptedTo: to,
        expectedFrom: 'e2',
        expectedTo: 'e4',
        revertFen: this.game.fen(),
        isBlindStreak: false
      });
    }
  });

  await driver.connect();

  // 1. Wrong legal move 1. d4 broadcast repeatedly every 30ms (< 90ms debounceMs!)
  const wrongD4 = 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR';
  const broadcastTimer = setInterval(() => {
    env.fenNotifyChar.emitNotification(buildMockFenPacket(wrongD4));
  }, 30);

  await sleep(140);
  clearInterval(broadcastTimer);

  assert.strictEqual(attempted.length, 1, 'Wrong legal move MUST fire despite faster periodic FEN broadcasts');
  assert.deepStrictEqual(attempted[0], { from: 'd2', to: 'd4' });

  // Intermediate robotic transit square d3 while returning d4 -> d2 must NOT trigger a cascading 1. d3 mistake
  await sleep(35);
  assert.strictEqual(sync.isSyncing, true);
  const transitD3 = 'rnbqkbnr/pppppppp/8/8/8/3P4/PPP1PPPP/RNBQKBNR';
  env.fenNotifyChar.emitNotification(buildMockFenPacket(transitD3));
  await sleep(95);
  assert.strictEqual(attempted.length, 1, 'Robotic return transit square d3 must NOT fire a false second wrong move');

  // Wait for wrong-move revert sync safety timeout to unlock baseline, then test illegal jump e2 -> e5!
  await sleep(150);
  const illegalE5 = 'rnbqkbnr/pppppppp/8/4P3/8/8/PPPP1PPP/RNBQKBNR';
  assert.deepStrictEqual(
    detectIllegalSinglePieceMove(new Chess().fen(), illegalE5, 'white'),
    { from: 'e2', to: 'e5' }
  );

  // Half-completed legal castling (Ke1 -> g1 while Rook still on h1) must NOT be flagged as illegal
  const castleReadyFen = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
  const halfCastlePlacement = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ2KR';
  assert.strictEqual(detectIllegalSinglePieceMove(castleReadyFen, halfCastlePlacement, 'white'), null);

  env.fenNotifyChar.emitNotification(buildMockFenPacket(illegalE5));
  await sleep(170);
  assert.strictEqual(attempted.length, 2, 'Illegal single-piece drop must also trigger error & robotic piece return');
  assert.deepStrictEqual(attempted[1], { from: 'e2', to: 'e5' });

  await sync.disconnect();
});

// ==========================================
// 4. Documentation & UI Integration Checks
// ==========================================
console.log('\n[4. Protocol Spec Document & Minimalist Bluetooth UI]');

await test('docs/chessnut-move-protocol.md documents verified BLE UUIDs and opcodes', () => {
  const doc = fs.readFileSync(path.resolve('docs/chessnut-move-protocol.md'), 'utf8');
  assert.ok(doc.includes('1b7e8261-2877-41c3-b46e-cf057c562023'));
  assert.ok(doc.includes('1b7e8272-2877-41c3-b46e-cf057c562023'));
  assert.ok(doc.includes('0x42') && doc.includes('0x21'));
  assert.ok(doc.includes('0x43, 0x20'));
  assert.ok(doc.includes('0x21, 0x01, 0x00'));
});

await test('index.html, components.css, and main.css include Bluetooth button, popover controls, and browser notice', () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  const compCss = fs.readFileSync(path.resolve('styles/components.css'), 'utf8');
  const mainCss = fs.readFileSync(path.resolve('styles/main.css'), 'utf8');

  assert.ok(html.includes('id="btn-bluetooth"'), 'Top bar must include #btn-bluetooth');
  assert.ok(html.includes('id="bluetooth-popover-overlay"'), 'DOM must include #bluetooth-popover-overlay');
  assert.ok(html.includes('id="btn-bt-sync"'), 'Popover must include Sync Board button');
  assert.ok(html.includes('id="btn-bt-stop"'), 'Popover must include Stop Movement button');
  assert.ok(html.includes('id="btn-bt-flip-toggle"'), 'Popover must include Flip Physical Board toggle');
  assert.ok(html.includes('id="btn-bt-disconnect"'), 'Popover must include Disconnect button');
  assert.ok(html.includes('Bluefy'), 'Unsupported notice must mention Chrome/Edge and Bluefy on iOS');

  assert.ok(compCss.includes('.bluetooth-pill-btn'), 'components.css must style .bluetooth-pill-btn');
  assert.ok(compCss.includes('.is-connecting') && compCss.includes('.is-connected') && compCss.includes('.is-syncing'), 'components.css must style all visual connection states');
  assert.ok(mainCss.includes('#btn-bluetooth'), 'main.css must style compact mobile #btn-bluetooth');
});

console.log('\n============================================================');
console.log(`TEST RESULTS: ${passedTests} Passed, ${totalTests - passedTests} Failed`);
console.log('============================================================');

if (passedTests === totalTests) {
  console.log('ALL CHESSNUT MOVE BLUETOOTH & SYNC TESTS PASSED!\n');
  process.exit(0);
} else {
  console.error('SOME TESTS FAILED!\n');
  process.exit(1);
}
