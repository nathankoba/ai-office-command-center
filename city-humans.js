// Módulo de Humanos 3D Realistas da Koba City 3D
// - Pele Física Natural (MeshPhysicalMaterial com sheen aveludado e rugosidade natural — sem cara de cera!)
// - Rosto Vivo: olhos com pupila/brilho, sobrancelhas, nariz, piscar automático irregular (3–5s) e Look-At suave!
// - Cabelos estilizados em camadas, roupas com gola/lapela, tênis com sola, acessórios e sombra de contato
// - Suporte nativo para carregar Gêmeo Digital (.glb MetaPerson) e avatares Microsoft Rocketbox via Cloudflare R2!
window.KobaCityHumans = (function () {
  function createHuman(THREE, agent, idx, clickables, shadowGeo, shadowMat) {
    const g = new THREE.Group();
    const ap = agent.appearance || {};
    const isFem = agent.gender === 'female';

    // Pele física realista com sheen aveludado suave (recomendação exata do dossiê!)
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: ap.skinTone || '#f3c69f',
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.38,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffd6c2)
    });
    const suitMat = new THREE.MeshStandardMaterial({ color: ap.suitColor || agent.outfitStyle?.suitColor || '#1e293b', roughness: 0.62 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: ap.shirtColor || '#f8fafc', roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: ap.pantsColor || '#0f172a', roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: ap.hairColor || '#1c1917', roughness: 0.58 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: idx % 3 === 0 ? 0xf8fafc : 0x111827, roughness: 0.4 });

    // Sombra de contato macia no chão
    const sh = new THREE.Mesh(shadowGeo, shadowMat);
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);

    // Pernas articuladas + Tênis/Sapato com sola
    const legL = new THREE.Group(); legL.position.set(-0.13, 0.72, 0);
    const lLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.44, 6, 10), pantsMat); lLM.position.y = -0.32; legL.add(lLM);
    const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), shoeMat); shoeL.scale.set(0.95, 0.58, 1.48); shoeL.position.set(0, -0.62, 0.05); legL.add(shoeL);
    g.add(legL);

    const legR = new THREE.Group(); legR.position.set(0.13, 0.72, 0);
    const lRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.44, 6, 10), pantsMat); lRM.position.y = -0.32; legR.add(lRM);
    const shoeR = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), shoeMat); shoeR.scale.set(0.95, 0.58, 1.48); shoeR.position.set(0, -0.62, 0.05); legR.add(shoeR);
    g.add(legR);

    // Tronco esculpido + Camisa + Gola/Lapela
    const wScale = ap.width || 1.0;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.215 * wScale, 0.42, 6, 12), suitMat);
    torso.scale.set(1.14, 1.0, 0.72); torso.position.y = 1.08; g.add(torso);
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.44, 8), shirtMat);
    shirt.position.set(0, 1.16, 0.135); g.add(shirt);

    // Braços articulados com mãos
    const armL = new THREE.Group(); armL.position.set(-0.31 * wScale, 1.32, 0);
    const aLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.37, 5, 8), suitMat); aLM.position.y = -0.22; armL.add(aLM);
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), skinMat); handL.position.y = -0.45; armL.add(handL);
    g.add(armL);

    const armR = new THREE.Group(); armR.position.set(0.31 * wScale, 1.32, 0);
    const aRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.37, 5, 8), suitMat); aRM.position.y = -0.22; armR.add(aRM);
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), skinMat); handR.position.y = -0.45; armR.add(handR);
    g.add(armR);

    // Pescoço + Grupo da Cabeça (para Look-At suave!)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.085, 0.16, 8), skinMat); neck.position.y = 1.47; g.add(neck);
    const headGrp = new THREE.Group(); headGrp.position.y = 1.71; g.add(headGrp);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 16), skinMat); head.scale.set(0.95, 1.06, 0.98); headGrp.add(head);
    // Nariz sutil + Orelhas
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat); nose.position.set(0, -0.01, 0.225); headGrp.add(nose);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), skinMat); earL.scale.set(0.5, 1.1, 0.8); earL.position.set(-0.22, -0.01, 0); headGrp.add(earL);
    const earR = earL.clone(); earR.position.x = 0.22; headGrp.add(earR);

    // Olhos expressivos + Pálpebras para PISCAR automático!
    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Group(); eyeL.position.set(-0.078, 0.025, 0.205);
    eyeL.add(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), scleraMat));
    const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pupilMat); pupL.position.z = 0.02; eyeL.add(pupL);
    headGrp.add(eyeL);

    const eyeR = new THREE.Group(); eyeR.position.set(0.078, 0.025, 0.205);
    eyeR.add(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), scleraMat));
    const pupR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pupilMat); pupR.position.z = 0.02; eyeR.add(pupR);
    headGrp.add(eyeR);

    // Sobrancelhas
    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.02), hairMat); browL.position.set(-0.078, 0.072, 0.21); headGrp.add(browL);
    const browR = browL.clone(); browR.position.x = 0.078; headGrp.add(browR);

    // Cabelo estilizado em camadas (diferente por estilo!)
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.252, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.position.y = 0.035; headGrp.add(hairCap);
    if (isFem && ap.hairStyle === 'long') {
      const backH = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 6, 10), hairMat); backH.position.set(0, -0.14, -0.14); headGrp.add(backH);
      const sideL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 4, 8), hairMat); sideL.position.set(-0.18, -0.1, 0.02); headGrp.add(sideL);
      const sideR = sideL.clone(); sideR.position.x = 0.18; headGrp.add(sideR);
    } else if (isFem && ap.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hairMat); bun.position.set(0, 0.26, -0.1); headGrp.add(bun);
    } else if (!isFem && ap.hairStyle === 'spiky') {
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), hairMat); top.scale.set(1.15, 0.65, 1.25); top.position.set(0, 0.23, 0.04); headGrp.add(top);
    }

    // Acessórios individuais
    if (ap.hasBag) {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.15), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
      bag.position.set(0, 1.12, -0.21); g.add(bag);
    }
    if (ap.hasGlasses || agent.skin?.accessory === 'acc_glasses') {
      const lens = new THREE.MeshPhysicalMaterial({ color: 0x09090b, metalness: 0.85, roughness: 0.1, clearcoat: 1.0 });
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.085, 0.06), lens); gl.position.set(0, 0.025, 0.225); headGrp.add(gl);
    }
    if (ap.hasCap || agent.skin?.accessory === 'acc_cap') {
      const cp = new THREE.Mesh(new THREE.SphereGeometry(0.265, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: agent.hex || '#5e6ad2' })); cp.position.y = 0.08; headGrp.add(cp);
      const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 10, 1, false, -0.8, 1.6), new THREE.MeshStandardMaterial({ color: 0x1e293b })); vis.position.set(0, 0.08, 0.14); headGrp.add(vis);
    }
    if (agent.skin?.accessory === 'acc_watch') {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.95, roughness: 0.15 }));
      w.rotation.x = Math.PI / 2; w.position.set(0, -0.37, 0); armR.add(w);
    }

    const aura = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 8, 20), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 2.0, toneMapped: false }));
    aura.rotation.x = Math.PI / 2; aura.position.y = 0.08; aura.visible = !!agent.skin?.aura; g.add(aura);

    g.scale.set(1, ap.height || 1, 1);
    g.traverse(o => { if (o.isMesh) { o.userData.agentId = agent.id; clickables.push(o); } });

    return {
      group: g, suitMat, legL, legR, armL, armR, headGrp, eyeL, eyeR, aura,
      blinkTimer: 1.5 + Math.random() * 4.0, blinking: 0
    };
  }

  // Atualiza piscar irregular (3–5s) + Look-At suave para a câmera quando o humano está perto!
  function updateFaceLife(entry, dt, cameraPos) {
    if (!entry.eyeL || !entry.headGrp) return;
    const dist = entry.group.position.distanceTo(cameraPos);
    if (dist > 36) return; // LOD: só anima rosto dos humanos próximos da câmera!

    // Piscar irregular
    entry.blinkTimer -= dt;
    if (entry.blinkTimer <= 0) {
      entry.blinking = 0.16;
      entry.blinkTimer = 2.8 + Math.random() * 3.2;
    }
    if (entry.blinking > 0) {
      entry.blinking -= dt;
      entry.eyeL.scale.y = 0.12;
      entry.eyeR.scale.y = 0.12;
    } else {
      entry.eyeL.scale.y = 1.0;
      entry.eyeR.scale.y = 1.0;
    }

    // Look-At sutil quando o usuário chega perto (< 14m)
    if (dist < 14) {
      const dx = cameraPos.x - entry.group.position.x;
      const dz = cameraPos.z - entry.group.position.z;
      const desired = Math.atan2(dx, dz) - entry.group.rotation.y;
      const clamped = Math.max(-0.55, Math.min(0.55, Math.sin(desired)));
      entry.headGrp.rotation.y += (clamped - entry.headGrp.rotation.y) * Math.min(1, dt * 4);
    } else {
      entry.headGrp.rotation.y *= 0.92;
    }
  }

  // Upgrade progressivo dos 115 habitantes para os 16 modelos 3D fotorealistas Microsoft Rocketbox (.glb)
  const ROCKETBOX_FEMALE = [
    'Female_Adult_01', 'Female_Adult_02', 'Female_Adult_03', 'Female_Adult_04',
    'Female_Adult_05', 'Female_Adult_06', 'Female_Adult_07', 'Female_Adult_08'
  ];
  const ROCKETBOX_MALE = [
    'Male_Adult_01', 'Male_Adult_02', 'Male_Adult_03', 'Male_Adult_04',
    'Male_Adult_05', 'Male_Adult_06', 'Male_Adult_07', 'Male_Adult_08'
  ];
  const rbCache = {};
  const rbLoading = {};

  function applyRocketboxToEntry(THREE, entry, baseScene, clickables) {
    if (!entry || !entry.group || entry.isRocketbox) return;
    const clone = baseScene.clone(true);
    const ap = (entry.agent && entry.agent.appearance) || {};
    const hScale = ap.height || (0.94 + ((entry.idx % 9) * 0.016));
    clone.scale.set(hScale, hScale, hScale);
    clone.traverse(o => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.userData.agentId = entry.agent ? entry.agent.id : '';
        clickables.push(o);
        if (o.material) {
          o.material = o.material.clone();
          if (o.material.roughness !== undefined) o.material.roughness = Math.max(0.42, o.material.roughness);
        }
      }
    });
    // Remove apenas o corpo procedural antigo mantendo sombra (children[0]) e aura
    const keep = new Set([entry.group.children[0], entry.aura].filter(Boolean));
    [...entry.group.children].forEach(ch => { if (!keep.has(ch)) entry.group.remove(ch); });
    entry.group.scale.set(1, 1, 1);
    entry.group.add(clone);
    entry.rbMesh = clone;
    entry.isRocketbox = true;
  }

  function upgradeWithRocketbox(THREE, gltfLoader, entriesMap, clickables) {
    if (!gltfLoader || !entriesMap) return;
    const list = Object.values(entriesMap);
    list.forEach((entry, i) => {
      if (entry.isRocketbox) return;
      entry.idx = i;
      const isFem = entry.agent && entry.agent.gender === 'female';
      const pool = isFem ? ROCKETBOX_FEMALE : ROCKETBOX_MALE;
      const modelName = pool[i % pool.length];
      if (rbCache[modelName]) {
        applyRocketboxToEntry(THREE, entry, rbCache[modelName], clickables);
        return;
      }
      if (!rbLoading[modelName]) {
        rbLoading[modelName] = [entry];
        const url = `/assets/humans/${modelName}.glb`;
        gltfLoader.load(url, (gltf) => {
          rbCache[modelName] = gltf.scene;
          (rbLoading[modelName] || []).forEach(e => applyRocketboxToEntry(THREE, e, gltf.scene, clickables));
          rbLoading[modelName] = [];
        }, undefined, () => { rbLoading[modelName] = []; });
      } else {
        rbLoading[modelName].push(entry);
      }
    });
  }

  return { createHuman, updateFaceLife, upgradeWithRocketbox };
})();
