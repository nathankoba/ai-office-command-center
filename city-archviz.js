// Módulo ArchViz & Interiores Realistas da Koba City 3D
// - Shader de Janelas 3D com Paralaxe (efeito GTA V / Spider-Man sem pesar na GPU!)
// - Brises, Sacadas, Sancas com LED quente (3000K), Pendentes e Interiores Mobiliados no Detalhe
//   (Torre Koba HQ + Estúdio Podcast, Boutique, Café Artesanal, Restaurante Fine Dining, Balada com God Rays, Cobertura VIP)
window.KobaCityArchViz = (function () {
  // 1. Material Shader de Janelas 3D com Paralaxe (Parallax Interior Mapping!)
  function createParallaxBuildingMaterial(THREE, kind) {
    const tint = kind === 'vip' ? new THREE.Color(0x0b162a) : kind === 'mid' ? new THREE.Color(0x1f2937) : new THREE.Color(0x475569);
    const roomWarm = kind === 'vip' ? new THREE.Color(0xbae6fd) : new THREE.Color(0xfde68a);
    return new THREE.ShaderMaterial({
      uniforms: {
        uWallColor: { value: tint },
        uRoomLight: { value: roomWarm },
        uCols: { value: kind === 'vip' ? 6.0 : 5.0 },
        uRows: { value: kind === 'vip' ? 12.0 : 6.0 },
        uNight: { value: 0.75 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uWallColor;
        uniform vec3 uRoomLight;
        uniform float uCols;
        uniform float uRows;
        uniform float uNight;
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vNormal;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 grid = vec2(vUv.x * uCols, vUv.y * uRows);
          vec2 cell = floor(grid);
          vec2 f = fract(grid);

          // Moldura arquitetônica com profundidade ao redor de cada janela
          float frameX = step(0.11, f.x) * step(f.x, 0.89);
          float frameY = step(0.14, f.y) * step(f.y, 0.86);
          float isWin = frameX * frameY;

          if (isWin < 0.5) {
            // Alvenaria / concreto com linha de laje sutil
            float slab = step(f.y, 0.08) * 0.14;
            gl_FragColor = vec4(uWallColor * (0.9 + slab), 1.0);
            return;
          }

          // Parallax Interior Mapping: projeta quarto/escritório 3D dentro da janela!
          vec3 V = normalize(vViewPos);
          vec2 winUv = (f - vec2(0.11, 0.14)) / vec2(0.78, 0.72);
          vec2 parallax = vec2(V.x, V.y) * 0.24;
          vec2 backUv = clamp(winUv - parallax, 0.0, 1.0);

          float seed = hash21(cell);
          float lit = step(0.32, seed) * (0.45 + 0.55 * uNight);

          // Teto iluminado + parede de fundo + chão + silhueta de mobília/cortina
          float ceiling = smoothstep(0.75, 0.98, backUv.y) * 0.45;
          float floorDark = smoothstep(0.28, 0.0, backUv.y) * 0.35;
          float curtain = step(winUv.x, 0.16 * fract(seed * 7.3)) * 0.35;
          float deskSil = step(backUv.y, 0.32) * step(0.25, backUv.x) * step(backUv.x, 0.75) * 0.28;

          vec3 roomCol = mix(vec3(0.06, 0.09, 0.14), uRoomLight * (0.65 + ceiling - floorDark - deskSil), lit);
          roomCol *= (1.0 - curtain);

          // Reflexo sutil no vidro (Fresnel)
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), V), 0.0), 3.0);
          vec3 finalCol = mix(roomCol, vec3(0.65, 0.82, 0.98), fresnel * 0.45);
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `
    });
  }

  // 2. Helper: Planta arquitetônica em vaso minimalista
  function addPlant(THREE, parent, x, z, scale = 1) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.17 * scale, 0.42 * scale, 10), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
    pot.position.set(x, 0.52, z); parent.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.3 * scale, 10, 10), leafMat); l1.position.set(x, 0.95 * scale, z); parent.add(l1);
    const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 8, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 })); l2.position.set(x + 0.14, 1.15 * scale, z - 0.06); parent.add(l2);
  }

  // 3. Mobiliário ArchViz da Torre Koba HQ (Escritório High Ticket + Estúdio de Podcast!)
  function furnishKobaHQ(THREE, hq) {
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.42 });
    const marbleDark = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.15, clearcoat: 0.9 });
    const leatherBlack = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const leatherCaramel = new THREE.MeshStandardMaterial({ color: 0x9a4d1e, roughness: 0.52 });
    const metalBlack = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25 });
    const warmLed = new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xfbbf24, emissiveIntensity: 1.8, toneMapped: false });

    // Painel ripado de madeira nogueira na parede de fundo + Sanca com LED quente (3000K)
    for (let rx = -6.8; rx <= 6.8; rx += 0.36) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.08), walnutMat);
      slat.position.set(rx, 1.55, -5.82); hq.add(slat);
    }
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.06, 0.06), warmLed);
    ledStrip.position.set(0, 2.75, -5.75); hq.add(ledStrip);

    // Mesa Presidencial / Reunião Estratégica em Nogueira + Cadeiras Executivas
    const confTable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.8), walnutMat);
    confTable.position.set(-3.2, 1.04, -1.8); confTable.castShadow = true; hq.add(confTable);
    const confBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 0.8), marbleDark);
    confBase.position.set(-3.2, 0.65, -1.8); hq.add(confBase);
    [-4.4, -3.2, -2.0].forEach(cx => {
      [-2.95, -0.65].forEach(cz => {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12), leatherBlack); seat.position.set(cx, 0.72, cz); hq.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.1), leatherBlack); back.position.set(cx, 1.08, cz + (cz < -1.8 ? -0.24 : 0.24)); hq.add(back);
      });
    });

    // Estúdio de Podcast & Gravação (Lado Direito da Torre HQ!)
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.04, 4.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 }));
    rug.position.set(4.2, 0.34, -1.8); hq.add(rug);
    const podTable = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 20), walnutMat);
    podTable.position.set(4.2, 1.02, -1.8); hq.add(podTable);
    const podLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 0.68, 12), metalBlack);
    podLeg.position.set(4.2, 0.66, -1.8); hq.add(podLeg);
    // 3 Poltronas em couro caramelo + microfones broadcast
    [[2.7, -1.8], [5.7, -1.8], [4.2, -3.3]].forEach(([px, pz]) => {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.72), leatherCaramel); chair.position.set(px, 0.68, pz); hq.add(chair);
      const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8), metalBlack); mic.position.set(px + (4.2 - px) * 0.45, 1.24, pz + (-1.8 - pz) * 0.45); hq.add(mic);
    });
    // Balcão de Recepção em Mármore Nero Marquina + Plantas
    const recep = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 0.85), marbleDark); recep.position.set(0, 0.82, 4.1); hq.add(recep);
    const recepLed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.06), warmLed); recepLed.position.set(0, 0.42, 4.54); hq.add(recepLed);
    addPlant(THREE, hq, -6.6, -5.0, 1.1); addPlant(THREE, hq, 6.6, -5.0, 1.1); addPlant(THREE, hq, -6.6, 4.8, 1.0); addPlant(THREE, hq, 6.6, 4.8, 1.0);
  }

  // 4. Mobiliário ArchViz das Lojas (Boutique, Café Artesanal, Restaurante Fine Dining e Balada com God Rays!)
  function furnishStores(THREE, { bout, cafe, rest, club }) {
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.88, roughness: 0.22 });
    const warmAmber = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.9, toneMapped: false });

    if (bout) {
      // Arara em latão + pufe central + balcão travertino + espelho iluminado
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.4, 8), brass); bar.rotation.z = Math.PI / 2; bar.position.set(-1.2, 1.85, -3.1); bout.add(bar);
      [0x09090b, 0x1d4ed8, 0x7f1d1d, 0xa3e635, 0xf8fafc, 0xb45309].forEach((c, i) => {
        const piece = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
        piece.position.set(-3.0 + i * 0.7, 1.38, -3.1); bout.add(piece);
      });
      const puff = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.48, 18), new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 })); puff.position.set(0, 0.56, 0.4); bout.add(puff);
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.08), warmAmber); mirrorFrame.position.set(3.5, 1.35, -3.1); bout.add(mirrorFrame);
      addPlant(THREE, bout, -3.6, 2.8, 1.0);
    }

    if (cafe) {
      // Balcão + máquina espresso inox + vitrine de vidro + 3 mesinhas bistrô com pendentes âmbar 2700K
      const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.02, 0.95), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.48 })); counter.position.set(-0.6, 0.82, -2.8); cafe.add(counter);
      const esp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.55), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })); esp.position.set(-1.8, 1.65, -2.8); cafe.add(esp);
      [[-2.4, 1.2], [0.6, 1.2], [2.8, -0.4]].forEach(([tx, tz]) => {
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); tb.position.set(tx, 1.02, tz); cafe.add(tb);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.7, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b })); leg.position.set(tx, 0.66, tz); cafe.add(leg);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), warmAmber); lamp.position.set(tx, 2.55, tz); cafe.add(lamp);
      });
      addPlant(THREE, cafe, 3.6, 2.8, 0.95);
    }

    if (rest) {
      // Adega iluminada piso-teto + mesas Fine Dining com toalha branca e velas acesas
      const cellar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 0.6), new THREE.MeshStandardMaterial({ color: 0x29150b, emissive: 0x78350f, emissiveIntensity: 0.45 })); cellar.position.set(0, 1.4, -3.7); rest.add(cellar);
      [[-2.5, 0.6], [0, 1.4], [2.5, 0.6], [-2.5, -1.6], [2.5, -1.6]].forEach(([tx, tz]) => {
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })); tb.position.set(tx, 1.02, tz); rest.add(tb);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 8), warmAmber); candle.position.set(tx, 1.18, tz); rest.add(candle);
      });
    }

    if (club) {
      // Ilha 360° de bar + Cabine DJ LED + 2 Feixes Volumétricos (God Rays cônicos giratórios!)
      const dj = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.2, 1.1), new THREE.MeshStandardMaterial({ color: 0x09090b, emissive: 0xf43f5e, emissiveIntensity: 1.9, toneMapped: false })); dj.position.set(0, 0.92, -4.2); club.add(dj);
      const ray1 = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
      ray1.position.set(-2.0, 2.8, 0.2); club.add(ray1);
      const ray2 = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
      ray2.position.set(2.0, 2.8, 0.2); club.add(ray2);
      return { rays: [ray1, ray2] };
    }
    return { rays: [] };
  }

  // 5. Decoração da Cobertura Bilionária (Piscina infinita vidro estrutural + Fire Pit acesa + Brises!)
  function enhanceVipTower(THREE, scene, x, z, bh) {
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 });
    // Brises verticais elegantes na fachada
    for (let i = -3.8; i <= 3.8; i += 1.1) {
      const brise = new THREE.Mesh(new THREE.BoxGeometry(0.14, bh - 1, 0.35), brass);
      brise.position.set(x + i, bh / 2, z + 4.4); scene.add(brise);
    }
    // Lareira de chão (Fire Pit) no terraço da cobertura!
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.35, 14), new THREE.MeshStandardMaterial({ color: 0x1e293b })); pit.position.set(x - 2.4, bh + 0.2, z + 2.2); scene.add(pit);
    const fire = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 2.6, toneMapped: false })); fire.position.set(x - 2.4, bh + 0.45, z + 2.2); scene.add(fire);
    // Guarda-corpo de vidro sem montante no terraço
    const railGlass = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, roughness: 0.05, clearcoat: 1.0 });
    const gFront = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.1, 0.08), railGlass); gFront.position.set(x, bh + 0.55, z + 4.3); scene.add(gFront);
  }

  // 6. Mobiliário 3D + Decoração de Paredes em TODOS os prédios e casas abertas (adeus paredes vazias!)
  function decorateWalls(THREE, grp, bw, bd, accentHex) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 });
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: accentHex || 0xfbbf24, emissiveIntensity: 1.5, toneMapped: false });
    const artCols = [0x38bdf8, 0xf59e0b, 0xa855f7, 0x10b981, 0xf43f5e, 0xeab308];
    const nArt = bw > 12 ? 3 : 2;
    for (let i = 0; i < nArt; i++) {
      const ax = (i - (nArt - 1) / 2) * (bw / (nArt + 0.5));
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.08), frameMat);
      frame.position.set(ax, 1.85, -bd / 2 + 0.16); grp.add(frame);
      const canvas = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.09), new THREE.MeshStandardMaterial({ color: artCols[(i + Math.abs(Math.round(bw))) % artCols.length], roughness: 0.45 }));
      canvas.position.set(ax, 1.85, -bd / 2 + 0.17); grp.add(canvas);
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.08), ledMat);
      sconce.position.set(ax, 2.52, -bd / 2 + 0.18); grp.add(sconce);
    }
    // Quadro + prateleira iluminada na parede esquerda
    const lFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 1.8), frameMat);
    lFrame.position.set(-bw / 2 + 0.16, 1.8, 0); grp.add(lFrame);
    const lArt = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 1.6), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: accentHex || 0x38bdf8, emissiveIntensity: 0.35 }));
    lArt.position.set(-bw / 2 + 0.17, 1.8, 0); grp.add(lArt);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 2.2), new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.45 }));
    shelf.position.set(-bw / 2 + 0.26, 1.05, 0); grp.add(shelf);
  }

  function addSofaLounge(THREE, grp, x, z, rotY, col) {
    const g = new THREE.Group(); g.position.set(x, 0.32, z); g.rotation.y = rotY || 0;
    const mat = new THREE.MeshStandardMaterial({ color: col || 0x334155, roughness: 0.78 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.45 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.44, 0.95), mat); base.position.set(0, 0.24, 0); g.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.56, 0.22), mat); back.position.set(0, 0.62, -0.36); g.add(back);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.95), mat); armL.position.set(-1.14, 0.48, 0); g.add(armL);
    const armR = armL.clone(); armR.position.x = 1.14; g.add(armR);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.36, 0.72), wood); table.position.set(0, 0.20, 1.15); g.add(table);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 2.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })); rug.position.set(0, 0.02, 0.55); g.add(rug);
    grp.add(g);
  }

  function furnishAllBuildings(THREE, map) {
    const wood = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.48 });
    const darkM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.5 });
    const screenM = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 1.35, toneMapped: false });
    const goldM = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.22 });
    const greenFelt = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });

    if (map.mall) {
      addSofaLounge(THREE, map.mall, -4.0, 1.0, 0.2, 0x4c1d95);
      addSofaLounge(THREE, map.mall, 4.0, 1.0, -0.2, 0x1e3a8a);
      [-4.2, 0, 4.2].forEach(kx => {
        const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 1.3), darkM); kiosk.position.set(kx, 0.84, -2.5); map.mall.add(kiosk);
        const vit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.9), screenM); vit.position.set(kx, 1.55, -2.5); map.mall.add(vit);
      });
      addPlant(THREE, map.mall, -6.5, -3.5, 1.1); addPlant(THREE, map.mall, 6.5, -3.5, 1.1);
    }
    if (map.tech) {
      [-2.2, 2.2].forEach(tx => {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.2), wood); desk.position.set(tx, 1.02, -1.6); map.tech.add(desk);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.25), darkM); leg.position.set(tx, 0.64, -1.6); map.tech.add(leg);
        const tv = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.08), screenM); tv.position.set(tx, 1.55, -2.0); map.tech.add(tv);
      });
      addSofaLounge(THREE, map.tech, 0, 1.6, Math.PI, 0x0f172a);
      addPlant(THREE, map.tech, -3.6, 2.8, 0.95);
    }
    if (map.bar) {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.1, 1.0), wood); counter.position.set(0, 0.86, -3.2); map.bar.add(counter);
      [-2.4, -1.2, 0, 1.2, 2.4].forEach(sx => {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.78, 10), darkM); stool.position.set(sx, 0.70, -1.9); map.bar.add(stool);
      });
      addSofaLounge(THREE, map.bar, -2.0, 2.2, 0.15, 0x7c2d12);
      addSofaLounge(THREE, map.bar, 2.4, 2.2, -0.15, 0x7c2d12);
    }
    if (map.show) {
      const stage = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.65, 4.2), darkM); stage.position.set(0, 0.62, -2.8); map.show.add(stage);
      const ledWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.16), new THREE.MeshStandardMaterial({ color: 0x09090b, emissive: 0xeab308, emissiveIntensity: 1.4, toneMapped: false }));
      ledWall.position.set(0, 1.9, -4.8); map.show.add(ledWall);
      [-4.2, -1.4, 1.4, 4.2].forEach(bx => {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.75), wood); bench.position.set(bx, 0.56, 2.8); map.show.add(bench);
      });
    }
    if (map.cassino) {
      [[-2.4, -1.2], [2.4, -1.2], [0, 2.0]].forEach(([cx, cz]) => {
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.25, 0.85, 18), greenFelt); tbl.position.set(cx, 0.74, cz); map.cassino.add(tbl);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.08, 8, 20), goldM); rim.rotation.x = Math.PI / 2; rim.position.set(cx, 1.15, cz); map.cassino.add(rim);
      });
      addPlant(THREE, map.cassino, -4.2, -4.0, 1.0); addPlant(THREE, map.cassino, 4.2, -4.0, 1.0);
    }
    if (map.conc) {
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.25, 24), darkM); podium.position.set(0, 0.44, 0.2); map.conc.add(podium);
      const carShow = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 4.1), new THREE.MeshPhysicalMaterial({ color: 0xef4444, metalness: 0.75, roughness: 0.15, clearcoat: 1.0 }));
      carShow.position.set(0, 0.96, 0.2); map.conc.add(carShow);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.9), wood); desk.position.set(-2.5, 0.82, -3.6); map.conc.add(desk);
    }
    if (map.acad) {
      [-2.6, 0, 2.6].forEach(tx => {
        const tread = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 2.1), darkM); tread.position.set(tx, 0.46, -1.8); map.acad.add(tread);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.05, 0.14), screenM); panel.position.set(tx, 1.05, -2.7); map.acad.add(panel);
      });
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.65), new THREE.MeshStandardMaterial({ color: 0x0e7490 })); bench.position.set(0, 0.54, 1.8); map.acad.add(bench);
      addPlant(THREE, map.acad, -3.8, 3.2, 0.95);
    }
    if (map.banco) {
      const vault = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 18), goldM); vault.rotation.x = Math.PI / 2; vault.position.set(0, 1.6, -4.3); map.banco.add(vault);
      [-2.6, 2.6].forEach(bx => {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.9), darkM); desk.position.set(bx, 0.82, 0.8); map.banco.add(desk);
        const mon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.08), screenM); mon.position.set(bx, 1.56, 0.6); map.banco.add(mon);
      });
      addPlant(THREE, map.banco, -4.0, -3.5, 1.0); addPlant(THREE, map.banco, 4.0, -3.5, 1.0);
    }
  }

  return { createParallaxBuildingMaterial, furnishKobaHQ, furnishStores, enhanceVipTower, decorateWalls, furnishAllBuildings };
})();
