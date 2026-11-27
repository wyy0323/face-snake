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

  // 低频闷响：纯正弦、无高频谐波，听感是「咚」而不是「滴」
  function thud() {
    var ac = getContext();
    if (!ac || muted) return;

    var start = ac.currentTime;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, start);
    osc.frequency.exponentialRampToValueAtTime(220, start + 0.05);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.025, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.09);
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
      thud();
    },

    eat: function () {
      // 两段纯正弦上行，去掉方波谐波后不再刺耳
      blip(660, 0, 0.1, 'sine', 0.09);
      blip(990, 0.07, 0.13, 'sine', 0.07);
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
