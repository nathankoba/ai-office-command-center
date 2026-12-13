// Módulo de Modos de Jogo, Som Espacial 3D e Gravador de Reels da Koba City 3D
// Modos: 'orbit' (Deus/Satélite), 'walk' (1ª Pessoa CEO WASD), 'drive' (Dirigir Ferrari GTA), 'drone' (Voo Cinematográfico)
window.KobaCityModes = (function () {
  function attach({ THREE, scene, camera, controls, renderer, wrap, getWeather, isFireworks }) {
    let mode = 'orbit';
    const keys = {};
    let yaw = 0;
    let speed = 0;
    let carAngle = 0;

    // Ferrari do CEO para o Modo Direção (GTA)
    const ceoCar = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xe11d48, metalness: 0.72, roughness: 0.14, clearcoat: 1.0 });
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 3.2), bodyMat); cBody.position.y = 0.45; cBody.castShadow = true; ceoCar.add(cBody);
    const cCab = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.42, 1.5), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8, clearcoat: 1.0 })); cCab.position.set(0, 0.86, -0.15); ceoCar.add(cCab);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.8, toneMapped: false })); hl.position.set(0, 0.48, 1.62); ceoCar.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xef4444, emissiveIntensity: 2.4, toneMapped: false })); tl.position.set(0, 0.48, -1.62); ceoCar.add(tl);
    const headLightBeam = new THREE.SpotLight(0xfef9c3, 4.5, 32, 0.55, 0.4);
    headLightBeam.position.set(0, 0.7, 1.5);
    headLightBeam.target.position.set(0, 0.2, 16);
    ceoCar.add(headLightBeam, headLightBeam.target);
    ceoCar.position.set(0, 0.1, 9.5);
    ceoCar.visible = false;
    scene.add(ceoCar);

    // HUD flutuante de velocidade / controles
    const modeHud = document.createElement('div');
    modeHud.style.cssText = 'position:absolute;left:12px;top:12px;z-index:7;background:rgba(10,12,18,.88);backdrop-filter:blur(10px);border:1px solid rgba(94,106,210,.5);padding:6px 12px;border-radius:9px;font:700 11.5px "JetBrains Mono",monospace;color:#f8fafc;display:none';
    wrap.appendChild(modeHud);

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      keys[e.code] = true;
      if (e.code === 'Escape' && mode !== 'orbit') setMode('orbit');
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    function setMode(m) {
      mode = m || 'orbit';
      ceoCar.visible = mode === 'drive';
      controls.enabled = mode === 'orbit';
      if (mode === 'walk') {
        camera.position.set(0, 1.85, 11);
        yaw = Math.PI;
        modeHud.style.display = 'block';
        modeHud.textContent = '🚶 MODO 1ª PESSOA (CEO) · W A S D: Andar · ← →: Girar · ESC: Sair';
      } else if (mode === 'drive') {
        ceoCar.position.set(0, 0.12, 9.5);
        carAngle = Math.PI / 2; speed = 0;
        modeHud.style.display = 'block';
      } else if (mode === 'drone') {
        modeHud.style.display = 'block';
        modeHud.textContent = '🎥 MODO DRONE CINEMATOGRÁFICO ATIVO · Clique em "🛰️ Deus" ou ESC para parar';
      } else {
        modeHud.style.display = 'none';
      }
      return mode;
    }

    // === ÁUDIO ESPACIAL 3D SINTETIZADO (ZERO ARQUIVO EXTERNO, 100% GRATUITO!) ===
    let audioCtx = null, soundOn = false, rainGain = null, beatTimer = null;
    function toggleSound() {
      soundOn = !soundOn;
      if (soundOn) {
        try {
          if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          // Gerador de ruído suave para chuva
          const bufSize = audioCtx.sampleRate * 2;
          const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
          const noise = audioCtx.createBufferSource(); noise.buffer = buf; noise.loop = true;
          const filt = audioCtx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 950;
          rainGain = audioCtx.createGain(); rainGain.gain.value = 0.0;
          noise.connect(filt).connect(rainGain).connect(audioCtx.destination);
          noise.start();

          // Batida eletrônica espacial saindo da Balada (36, 0) e Arena Show (0, 30)!
          beatTimer = setInterval(() => {
            if (!soundOn || !audioCtx) return;
            const dClub = camera.position.distanceTo(new THREE.Vector3(36, 2, 0));
            const dShow = camera.position.distanceTo(new THREE.Vector3(0, 2, 30));
            const minD = Math.min(dClub, dShow);
            if (minD < 52) {
              const vol = Math.max(0.01, (1 - minD / 52) * 0.22);
              const osc = audioCtx.createOscillator();
              const g = audioCtx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(115, audioCtx.currentTime);
              osc.frequency.exponentialRampToValueAtTime(38, audioCtx.currentTime + 0.16);
              g.gain.setValueAtTime(vol, audioCtx.currentTime);
              g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
              osc.connect(g).connect(audioCtx.destination);
              osc.start(); osc.stop(audioCtx.currentTime + 0.19);
            }
          }, 480);
        } catch (e) {}
      } else {
        if (rainGain && audioCtx) rainGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
        if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
      }
      return soundOn;
    }

    // === GRAVADOR DE VÍDEO / REELS DIRETO DA KOBA CITY 3D ===
    let recorder = null, chunks = [], recording = false;
    function toggleRecord() {
      if (recording && recorder) {
        recorder.stop();
        recording = false;
        return false;
      }
      try {
        const stream = renderer.domElement.captureStream(30);
        chunks = [];
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `koba-city-3d-${Date.now()}.webm`;
          a.click();
        };
        recorder.start();
        recording = true;
        return true;
      } catch (e) {
        return false;
      }
    }

    function update(dt, now) {
      // Atualiza volume da chuva espacial
      if (soundOn && rainGain && audioCtx) {
        const targetV = (getWeather && getWeather() === 'rain') ? 0.14 : 0.0;
        rainGain.gain.setTargetAtTime(targetV, audioCtx.currentTime, 0.2);
      }

      if (mode === 'walk') {
        const moveSpeed = (keys.ShiftLeft || keys.ShiftRight) ? 18 : 10;
        if (keys.KeyA || keys.ArrowLeft) yaw += dt * 2.1;
        if (keys.KeyD || keys.ArrowRight) yaw -= dt * 2.1;
        const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        if (keys.KeyW || keys.ArrowUp) camera.position.addScaledVector(fwd, moveSpeed * dt);
        if (keys.KeyS || keys.ArrowDown) camera.position.addScaledVector(fwd, -moveSpeed * dt);
        camera.position.y = 1.85;
        const look = camera.position.clone().add(fwd);
        camera.lookAt(look.x, 1.75, look.z);
      } else if (mode === 'drive') {
        const accel = 24, maxSpd = 38;
        if (keys.KeyW || keys.ArrowUp) speed = Math.min(maxSpd, speed + accel * dt);
        else if (keys.KeyS || keys.ArrowDown) speed = Math.max(-14, speed - accel * dt);
        else speed *= Math.pow(0.28, dt);
        if (keys.Space) speed *= Math.pow(0.05, dt);

        if (Math.abs(speed) > 0.4) {
          const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
          carAngle += steer * dt * 2.4 * (speed > 0 ? 1 : -1);
        }
        ceoCar.rotation.y = carAngle;
        ceoCar.position.x += Math.sin(carAngle) * speed * dt;
        ceoCar.position.z += Math.cos(carAngle) * speed * dt;
        ceoCar.position.x = Math.max(-110, Math.min(110, ceoCar.position.x));
        ceoCar.position.z = Math.max(-110, Math.min(110, ceoCar.position.z));

        const back = new THREE.Vector3(-Math.sin(carAngle) * 9.5, 4.2, -Math.cos(carAngle) * 9.5);
        camera.position.lerp(ceoCar.position.clone().add(back), 0.12);
        camera.lookAt(ceoCar.position.x, ceoCar.position.y + 1.1, ceoCar.position.z);
        modeHud.textContent = `🏎️ FERRARI CEO · ${Math.abs(Math.round(speed * 4.5))} km/h · W A S D: Dirigir · Espaço: Drift · ESC: Sair`;
      } else if (mode === 'drone') {
        const ang = now * 0.00022;
        camera.position.set(Math.cos(ang) * 58, 22 + Math.sin(ang * 2) * 8, Math.sin(ang) * 58);
        camera.lookAt(0, 2.5, 0);
      }
    }

    return { setMode, getMode: () => mode, toggleSound, isSoundOn: () => soundOn, toggleRecord, isRecording: () => recording, update };
  }
  return { attach };
})();
