/*
 * Sound effects — synthesized with Web Audio, no audio files required.
 * The AudioContext is created lazily on the first user gesture so that
 * mobile autoplay policies are respected.
 */
(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;

  function getContext() {
    if (!ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }

  function blip(freq, delay, duration, type, volume) {
    if (muted) return;

    var ac = getContext();
    if (!ac) return;

    var start = ac.currentTime + delay;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  global.Sfx = {
    // 创建 / 恢复音频上下文，必须在用户手势中调用
    unlock: function () {
      getContext();
    },

    isMuted: function () {
      return muted;
    },

    setMuted: function (value) {
      muted = !!value;
    },

    turn: function () {
      blip(660, 0, 0.045, 'square', 0.035);
    },

    eat: function () {
      blip(880, 0, 0.07, 'square', 0.09);
      blip(1320, 0.06, 0.09, 'square', 0.075);
    },

    start: function () {
      blip(523.25, 0, 0.09, 'triangle', 0.09);
      blip(659.25, 0.09, 0.09, 'triangle', 0.09);
      blip(783.99, 0.18, 0.13, 'triangle', 0.09);
    },

    die: function () {
      blip(233.08, 0, 0.16, 'sawtooth', 0.07);
      blip(174.61, 0.13, 0.2, 'sawtooth', 0.07);
      blip(116.54, 0.27, 0.32, 'sawtooth', 0.07);
    }
  };
})(window);
