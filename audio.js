const pronunciation = (() => {
  const voicePreferences = [
    /ava.*(?:premium|enhanced|natural)|jenny|aria|michelle/,
    /samantha|ava|allison|jill|zira|google us english/,
    /female/,
  ];
  const speech = window.speechSynthesis;
  let activeClip;
  let request = 0;

  function status(message) {
    document.getElementById('audio-status').textContent = message;
  }

  function stop() {
    request++;
    if (activeClip) {
      activeClip.pause();
      activeClip.removeAttribute('src');
      activeClip.load();
      activeClip = undefined;
    }
    speech?.cancel();
    status('');
  }

  function americanVoice() {
    const voices = speech.getVoices().filter(voice => /^en[-_]us$/i.test(voice.lang));
    for (const preference of voicePreferences) {
      const voice = voices.find(candidate => preference.test(candidate.name.toLowerCase()));
      if (voice) return voice;
    }
    return voices.find(voice => voice.default) ?? voices[0];
  }

  function play(filename, text, slow = false) {
    stop();
    const current = request;
    const clip = new Audio('./audio/' + filename + '.mp3?v=2');
    activeClip = clip;

    function unavailable() {
      if (request === current) {
        status('Audio is unavailable on this device. Try listening again or open the app in your browser.');
      }
    }

    function fallback() {
      if (request !== current || activeClip !== clip) return;
      activeClip = undefined;
      clip.pause();
      clip.removeAttribute('src');
      clip.load();

      if (!speech || !window.SpeechSynthesisUtterance) {
        unavailable();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text.replace(/\s+\/\s+/g, ' '));
      const voice = americanVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = 'en-US';
      utterance.rate = slow ? 0.68 : 0.95;
      utterance.onerror = unavailable;
      speech.speak(utterance);
    }

    clip.addEventListener('error', fallback, { once: true });
    clip.play().catch(fallback);
  }

  // Initialize the voice list early. Some browsers populate it asynchronously.
  speech?.getVoices();
  window.addEventListener('pagehide', stop);
  return { play, stop };
})();
