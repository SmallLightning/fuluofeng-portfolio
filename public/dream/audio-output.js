(function() {
  "use strict";
  window.createDreamAudioOutput = function() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const boostDB = 6.5;
    const musicTrim = 0.51;
    let context = null;
    let input = null;
    let protection = null;
    if (AudioContext && location.protocol !== "file:") {
      try {
        context = new AudioContext();
        input = context.createGain();
        input.gain.value = 10 ** (boostDB / 20);
        protection = context.createDynamicsCompressor();
        protection.threshold.value = -2.8;
        protection.knee.value = 1;
        protection.ratio.value = 18;
        protection.attack.value = 2e-3;
        protection.release.value = 0.13;
        const headroom = context.createWaveShaper();
        const curve = new Float32Array(8193);
        for (let i = 0; i < curve.length; i++) {
          const sample = 2 * i / (curve.length - 1) - 1;
          const magnitude = Math.abs(sample);
          curve[i] = Math.sign(sample) * (magnitude < 0.9 ? magnitude : 0.9 + 0.06 * Math.tanh((magnitude - 0.9) / 0.06));
        }
        headroom.curve = curve;
        headroom.oversample = "2x";
        input.connect(protection);
        protection.connect(headroom);
        headroom.connect(context.destination);
      } catch (_) {
        context == null ? void 0 : context.close().catch(() => {
        });
        context = input = protection = null;
      }
    }
    function connectMusic(audio) {
      if (!context) return null;
      const channel = context.createGain();
      channel.gain.value = 0;
      const balance = context.createGain();
      balance.gain.value = musicTrim;
      channel.connect(balance);
      balance.connect(input);
      try {
        context.createMediaElementSource(audio).connect(channel);
      } catch (_) {
        channel.disconnect();
        balance.disconnect();
        return null;
      }
      return channel.gain;
    }
    return {
      context,
      input,
      connectMusic,
      describe: () => {
        var _a;
        return {
          backend: context ? "shared-output" : "native-media",
          boostDB: context ? boostDB : 0,
          musicOffsetDB: context ? 20 * Math.log10(musicTrim) : 0,
          peakReductionDB: (_a = protection == null ? void 0 : protection.reduction) != null ? _a : 0
        };
      }
    };
  };
})();
