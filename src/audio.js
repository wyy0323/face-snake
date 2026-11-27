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

  // 滑音：频率从一个值滑到另一个值，用于结束音的下坠感
  function slide(fromFreq, toFreq, delay, duration, volume) {
    if (muted) return;

    var ac = getContext();
    if (!ac) return;

    var start = ac.currentTime + delay;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(fromFreq, start);
    osc.frequency.exponentialRampToValueAtTime(toFreq, start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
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
      // 柔和的正弦三连上行，不用三角波，起音更圆
      blip(392, 0, 0.14, 'sine', 0.04);
      blip(523.25, 0.1, 0.14, 'sine', 0.04);
      blip(659.25, 0.2, 0.22, 'sine', 0.035);
    },

    die: function () {
      // 两段式下坠「呜——」，先短促滑一下，再拖长落到低音，收在低八度上
      slide(392, 294, 0, 0.18, 0.07);
      slide(294, 147, 0.16, 0.5, 0.075);
      slide(147, 98, 0.16, 0.5, 0.04);
    }
  };
})(window);
