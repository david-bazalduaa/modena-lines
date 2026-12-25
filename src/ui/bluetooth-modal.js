/* ============================================================
   BLUETOOTH E-BOARD TOP-BAR CONTROLLER & POPOVER MENU
   Manages the minimalist top-bar Bluetooth button states
   (Disconnected, Connecting, Connected, Syncing/Moving Pieces),
   direct user-gesture pairing, board controls, and browser notice.
   ============================================================ */

import { boardSyncController } from '../hardware/board-sync-controller.js';

class BluetoothModalController {
  constructor() {
    this.isOpen = false;
    this._initialized = false;
    this._toastTimer = null;
  }

  init() {
    if (this._initialized) return;
    this._initialized = true;

    this._bindEvents();
    this._renderStatus(boardSyncController.getStatus());

    boardSyncController.onStatusChange((status) => {
      this._renderStatus(status);
    });
  }

  _bindEvents() {
    // Main top-bar Bluetooth button:
    // - Unsupported browser -> open clean unsupported notice popover
    // - Disconnected -> invoke navigator.bluetooth.requestDevice directly in user gesture
    // - Connecting / Connected -> toggle compact Bluetooth control popover
    $('#btn-bluetooth').off('click').on('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const status = boardSyncController.getStatus();
      if (!status.supported) {
        this.open();
        return;
      }

      if (status.connectionState === 'disconnected') {
        await this._triggerDirectConnect();
        return;
      }

      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    });

    // Close controls (X button, unsupported Got It button, backdrop click, Escape key)
    $('#bluetooth-popover-close, #btn-bt-unsupported-close').off('click').on('click', (e) => {
      e.preventDefault();
      this.close();
    });

    $('#bluetooth-popover-overlay').off('click').on('click', (e) => {
      if (e.target.id === 'bluetooth-popover-overlay') {
        this.close();
      }
    });

    $(document).off('keydown.bluetoothModal').on('keydown.bluetoothModal', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Popover action: Connect (fallback button inside popover if disconnected)
    $('#btn-bt-connect').off('click').on('click', async (e) => {
      e.preventDefault();
      await this._triggerDirectConnect();
    });

    // Popover action: Sync Board (forces setAutoMove to current app FEN)
    $('#btn-bt-sync').off('click').on('click', async (e) => {
      e.preventDefault();
      const ok = await boardSyncController.manualSyncToCurrentPosition();
      if (ok) {
        this._showSubtleToast('Syncing physical board to current position');
      }
    });

    // Popover action: Emergency Stop Movement (stopAutoMove)
    $('#btn-bt-stop').off('click').on('click', async (e) => {
      e.preventDefault();
      await boardSyncController.stopMovement();
      this._showSubtleToast('Physical piece movement stopped');
    });

    // Popover action: Flip Physical Board 180°
    $('#btn-bt-flip-toggle').off('click').on('click', async (e) => {
      e.preventDefault();
      const nextFlipped = await boardSyncController.togglePhysicalFlip();
      this._renderStatus(boardSyncController.getStatus());
      if (boardSyncController.getStatus().connected) {
        this._showSubtleToast(nextFlipped ? 'Physical board flipped 180°' : 'Physical board set to standard orientation');
      }
    });

    // Popover action: Disconnect
    $('#btn-bt-disconnect').off('click').on('click', async (e) => {
      e.preventDefault();
      await boardSyncController.disconnect();
      this.close();
      this._showSubtleToast('Chessnut board disconnected');
    });
  }

  async _triggerDirectConnect() {
    try {
      const info = await boardSyncController.connectAndSync();
      this._showSubtleToast(`Connected to ${info.deviceName}`);
    } catch (err) {
      // User cancelled the native browser Bluetooth picker: remain silent and neutral
      if (err && (err.name === 'NotFoundError' || err.code === 8)) {
        return;
      }
      if (err && err.code === 'BLUETOOTH_UNSUPPORTED') {
        this.open();
        return;
      }
      console.warn('[BluetoothModal] Connection attempt failed:', err);
      this._showSubtleToast('Unable to connect to Chessnut board');
    }
  }

  open() {
    this._renderStatus(boardSyncController.getStatus());
    $('#bluetooth-popover-overlay').removeClass('hidden');
    $('#btn-bluetooth').attr('aria-expanded', 'true');
    this.isOpen = true;
  }

  close() {
    $('#bluetooth-popover-overlay').addClass('hidden');
    $('#btn-bluetooth').attr('aria-expanded', 'false');
    this.isOpen = false;
  }

  _renderStatus(status) {
    const $btn = $('#btn-bluetooth');
    if (!$btn.length) return;

    let visualState = 'disconnected';
    let btnTitle = 'Connect Chessnut Move Board';

    if (!status.supported) {
      visualState = 'disconnected';
      btnTitle = 'Chessnut Move Bluetooth (Browser Requirements)';
    } else if (status.connectionState === 'connecting') {
      visualState = 'connecting';
      btnTitle = 'Connecting to Chessnut Board...';
    } else if (status.connected && status.isSyncing) {
      visualState = 'syncing';
      btnTitle = `${status.deviceName || 'Chessnut Move'} · Syncing Pieces...`;
    } else if (status.connected) {
      visualState = 'connected';
      const batSuffix = status.battery ? ` (${status.battery.percentage}%)` : '';
      btnTitle = `${status.deviceName || 'Chessnut Move'} · Connected${batSuffix}`;
    }

    $btn
      .attr('data-bt-state', visualState)
      .attr('title', btnTitle)
      .attr('aria-label', btnTitle)
      .toggleClass('is-connecting', visualState === 'connecting')
      .toggleClass('is-connected', visualState === 'connected' || visualState === 'syncing')
      .toggleClass('is-syncing', visualState === 'syncing');

    // Toggle unsupported notice vs control panel inside popover
    if (!status.supported) {
      $('#bt-unsupported-panel').removeClass('hidden');
      $('#bt-connected-panel').addClass('hidden');
      return;
    }

    $('#bt-unsupported-panel').addClass('hidden');
    $('#bt-connected-panel').removeClass('hidden');

    // Status dot + title + device label
    const $dot = $('#bt-panel-dot');
    $dot
      .toggleClass('is-connecting', visualState === 'connecting')
      .toggleClass('is-connected', visualState === 'connected')
      .toggleClass('is-syncing', visualState === 'syncing');

    if (visualState === 'syncing') {
      $('#bt-status-title').text('Moving Pieces...');
      $('#bt-device-name').text(status.deviceName || 'Chessnut Move');
    } else if (visualState === 'connected') {
      $('#bt-status-title').text('Connected');
      const sensorTag = status.fenPacketCount > 0 ? ' · Live Sensors' : '';
      $('#bt-device-name').text(`${status.deviceName || 'Chessnut Move'}${sensorTag}`);
    } else if (visualState === 'connecting') {
      $('#bt-status-title').text('Connecting...');
      $('#bt-device-name').text('Awaiting Bluetooth handshake');
    } else {
      $('#bt-status-title').text('Disconnected');
      $('#bt-device-name').text('Ready to pair via Web Bluetooth');
    }

    // Battery badge
    const $battery = $('#bt-battery-badge');
    if (status.connected && status.battery && typeof status.battery.percentage === 'number') {
      const chargingPrefix = status.battery.isCharging ? '⚡ ' : '';
      $battery.text(`${chargingPrefix}${status.battery.percentage}%`).removeClass('hidden');
    } else {
      $battery.addClass('hidden').text('');
    }

    // Enable/disable live hardware buttons
    const canControl = status.connected;
    const canMove = status.connected && status.isMoveProfile;
    $('#btn-bt-sync').prop('disabled', !canMove);
    $('#btn-bt-stop').prop('disabled', !canMove);

    // Physical board flip switch state
    const isFlipped = Boolean(status.flipped);
    $('#btn-bt-flip-toggle')
      .toggleClass('active', isFlipped)
      .attr('aria-checked', isFlipped ? 'true' : 'false');

    // Connect vs Disconnect footer button visibility
    if (status.connectionState === 'disconnected') {
      $('#btn-bt-connect').removeClass('hidden');
      $('#btn-bt-disconnect').addClass('hidden');
    } else {
      $('#btn-bt-connect').addClass('hidden');
      $('#btn-bt-disconnect').removeClass('hidden');
    }
  }

  _showSubtleToast(message) {
    const $toast = $('#status-toast');
    const $msg = $('#toast-message');
    if (!$toast.length || !$msg.length) return;

    $('#toast-icon').addClass('hidden').text('');
    $msg.text(message);
    $toast
      .removeClass('hidden toast-success toast-error toast-warning')
      .addClass('toast-subtle');

    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
    }
    this._toastTimer = setTimeout(() => {
      $toast.addClass('hidden');
      this._toastTimer = null;
    }, 2200);
  }
}

export const bluetoothModal = new BluetoothModalController();
