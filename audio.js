const pronunciation = (() => {
  const voicePreferences = [
    /ava.*(?:premium|enhanced|natural)|jenny|aria|michelle/,
    /samantha|ava|allison|jill|zira|google us english/,
    /female/,
  ];
  const speech = window.speechSynthesis;
  let cancelClip;
  let request = 0;

  function status(message) {
    document.getElementById('audio-status').textContent = message;
  }

  function stop() {
    request++;
    cancelClip?.();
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

  function playClip(clip, filename, text, slow = false) {
    return new Promise(resolve => {
      function finish(played) {
        clip.removeEventListener('ended', ended);
        clip.removeEventListener('error', fallback);
        cancelClip = undefined;
        resolve(played);
      }

      function ended() {
        finish(true);
      }

      function cancel() {
        finish(false);
        clip.pause();
        clip.removeAttribute('src');
        clip.load();
      }

      function unavailable() {
        if (cancelClip !== cancel) return;
        status('Audio is unavailable on this device. Try listening again or open the app in your browser.');
        finish(false);
      }

      let usingSpeech = false;
      function fallback() {
        if (cancelClip !== cancel || usingSpeech) return;
        usingSpeech = true;
        clip.removeEventListener('ended', ended);
        clip.removeEventListener('error', fallback);
        if (!speech || !window.SpeechSynthesisUtterance) {
          unavailable();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(text.replace(/\s+\/\s+/g, ' '));
        const voice = americanVoice();
        if (voice) utterance.voice = voice;
        utterance.lang = 'en-US';
        utterance.rate = slow ? 0.68 : 0.95;
        utterance.onend = () => {
          if (cancelClip === cancel) finish(true);
        };
        utterance.onerror = unavailable;
        speech.speak(utterance);
      }

      cancelClip = cancel;
      clip.addEventListener('ended', ended);
      clip.addEventListener('error', fallback);
      clip.src = './audio/' + filename + '.mp3?v=4';
      clip.play().catch(fallback);
    });
  }

  function play(filename, text, slow = false) {
    stop();
    return playClip(new Audio(), filename, text, slow);
  }

  async function playAll(phrases) {
    stop();
    const current = request;
    // Reuse the audio element so the sequence can continue after the initial tap.
    const clip = new Audio();
    for (const phrase of phrases) {
      for (const [mode, text, pause] of [
        ['normal', phrase.en, 500],
        ['example', phrase.example, 900],
      ]) {
        if (request !== current) return;
        if (!await playClip(clip, phrase.id + '-' + mode, text)) return;
        await new Promise(resolve => setTimeout(resolve, pause));
      }
    }
  }

  // Initialize the voice list early. Some browsers populate it asynchronously.
  speech?.getVoices();
  window.addEventListener('pagehide', stop);
  return { play, playAll, stop };
})();
