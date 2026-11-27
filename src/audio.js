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

  var noise = null;

  function buildNoise(ac) {
    var frames = Math.max(1, Math.floor(ac.sampleRate * 0.03));
    var buffer = ac.createBuffer(1, frames, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < frames; i++) {
      var decay = 1 - i / frames;
      data[i] = (Math.random() * 2 - 1) * decay * decay * decay;
    }
    return buffer;
  }

  // 木质「滴」：短促正弦快速下滑，叠一层极轻的敲击噪声
  function woodTick() {
    var ac = getContext();
    if (!ac || muted) return;

    var start = ac.currentTime;

    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, start);
    osc.frequency.exponentialRampToValueAtTime(640, start + 0.035);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.03, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.07);

    if (!noise) noise = buildNoise(ac);
    var src = ac.createBufferSource();
    var filter = ac.createBiquadFilter();
    var tickGain = ac.createGain();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 1.1;
    tickGain.gain.value = 0.014;
    src.connect(filter);
    filter.connect(tickGain);
    tickGain.connect(ac.destination);
    src.start(start);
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
      woodTick();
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
