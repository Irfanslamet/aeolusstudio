import * as THREE from "three";

export function initializeGravitySite(whatsappNumber) {
  if (window.__gravitySiteStarted) return;
  window.__gravitySiteStarted = true;
    const mousePos = { x: 99, y: 99, isDown: false };
    const control = { progress: 0, started: false };
    let scrollRaf = 0;
    let loaderReady = false;
    let loaderValue = 0;
    let loaderLast = performance.now();
    let loaderLeaving = false;
    let loaderDone = false;

    const loader = document.getElementById("loader");
    const loaderStatus = document.getElementById("loader-status");
    const loaderCount = document.getElementById("loader-count");
    const progressFill = document.getElementById("progress-fill");
    const header = document.getElementById("site-header");
    const hero = document.querySelector(".hero");

    const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const smoothstep = (a, b, x) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

    function updateScrollProgress() {
      scrollRaf = 0;
      const vh = window.innerHeight || 1;
      const progress = window.scrollY / vh;
      control.progress = progress;
    }
    function requestProgressUpdate() {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollProgress);
    }
    window.addEventListener("scroll", requestProgressUpdate, { passive: true });
    window.addEventListener("resize", requestProgressUpdate, { passive: true });

    let smoothTarget = window.scrollY;
    let smoothCurrent = window.scrollY;
    let lastProgrammaticScrollY = null;
    window.addEventListener("wheel", event => {
      event.preventDefault();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      smoothTarget = Math.min(maxScroll, Math.max(0, smoothTarget + event.deltaY));
    }, { passive: false });
    function smoothScrollFrame() {
      smoothTarget = Math.min(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), smoothTarget);
      smoothCurrent += (smoothTarget - smoothCurrent) * 0.09;
      if (Math.abs(smoothTarget - smoothCurrent) < 0.1) smoothCurrent = smoothTarget;
      lastProgrammaticScrollY = smoothCurrent;
      window.scrollTo(0, smoothCurrent);
      requestAnimationFrame(smoothScrollFrame);
    }
    requestAnimationFrame(smoothScrollFrame);
    window.addEventListener("scroll", () => {
      if (lastProgrammaticScrollY !== null && Math.abs(window.scrollY - lastProgrammaticScrollY) < 1) return;
      smoothCurrent = window.scrollY;
      smoothTarget = smoothCurrent;
    }, { passive: true });

    document.querySelectorAll(".select-package").forEach(button => {
      button.addEventListener("click", () => {
        window.dispatchEvent(new CustomEvent("aeolus:select-package", { detail: button.dataset.package }));
        const orderSection = document.getElementById("order");
        smoothTarget = window.scrollY + orderSection.getBoundingClientRect().top;
      });
    });

    const floatingWhatsapp = document.getElementById("floating-whatsapp");
    if (/^62\d{8,13}$/.test(whatsappNumber)) {
      const message = "Halo Admin Aeolus Studio, saya mau konsultasi pembuatan website dulu nih.";
      floatingWhatsapp.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    } else {
      floatingWhatsapp.href = "#order";
      floatingWhatsapp.removeAttribute("target");
      floatingWhatsapp.addEventListener("click", event => {
        event.preventDefault();
        const orderSection = document.getElementById("order");
        smoothTarget = window.scrollY + orderSection.getBoundingClientRect().top;
      });
    }

    window.addEventListener("pointermove", event => {
      mousePos.x = (event.clientX / window.innerWidth) * 2 - 1;
      mousePos.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });
    window.addEventListener("mousedown", () => mousePos.isDown = true);
    window.addEventListener("mouseup", () => mousePos.isDown = false);

    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      }
    }, { threshold: 0.45 });
    document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

    function onSceneReady() { loaderReady = true; }
    function onLoaderDone() {
      if (loaderDone) return;
      loaderDone = true;
      control.started = true;
      header.classList.add("is-visible");
      hero.classList.add("is-visible");
    }
    function loaderFrame(now) {
      const dt = Math.min((now - loaderLast) / 1000, 0.05);
      loaderLast = now;
      const ceiling = loaderReady ? 100 : 92;
      loaderValue += (ceiling - loaderValue) * (loaderReady ? 6 : 1.7) * dt;
      if (loaderReady && loaderValue >= 99.4) loaderValue = 100;
      const shown = Math.min(100, Math.floor(loaderValue));
      loaderCount.textContent = String(shown).padStart(3, "0") + "%";
      progressFill.style.width = shown + "%";
      loaderStatus.textContent = shown >= 100 ? "Siap melaju" : "Menyiapkan pengalaman digital";
      if (loaderReady && loaderValue >= 99.9 && !loaderLeaving) {
        loaderLeaving = true;
        window.setTimeout(() => {
          loader.classList.add("leaving");
          window.setTimeout(onLoaderDone, 520);
        }, 140);
      }
      if (!loaderDone || !loaderReady) requestAnimationFrame(loaderFrame);
    }
    requestAnimationFrame(loaderFrame);

    function getAeolusColors() {
      return {
        pastel: new THREE.Color("#DFF8F5"),
        light: new THREE.Color("#68D7C6"),
        medium: new THREE.Color("#19AD9B"),
        deep: new THREE.Color("#096B76"),
        glass: new THREE.Color("#67C2E8")
      };
    }

    function createScene() {
      const container = document.getElementById("webgl");
      const canvas = document.getElementById("scene-canvas");
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, .1, 100);
      camera.position.set(0, 0, 11);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const palette = getAeolusColors();
      const hemiLight = new THREE.HemisphereLight(0xffffff, palette.medium, 1.6);
      scene.add(hemiLight);
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
      keyLight.position.set(-6, 10, 8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = .5;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -.0003;
      keyLight.shadow.radius = 12;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
      rimLight.position.set(8, 7, -8);
      scene.add(rimLight);
      const frontLight = new THREE.DirectionalLight(0xffffff, .4);
      frontLight.position.set(0, 0, 11);
      scene.add(frontLight);
      const sideBounceLight = new THREE.DirectionalLight(0xffffff, .3);
      sideBounceLight.position.set(-9, -2, 4);
      scene.add(sideBounceLight);

      let viewportWidth = 10;
      let viewportHeight = 6;
      const updateFrustumBounds = () => {
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        viewportHeight = 2 * Math.tan(fovRad / 2) * camera.position.z;
        viewportWidth = viewportHeight * (container.clientWidth / container.clientHeight);
      };
      updateFrustumBounds();
      const isMobile = window.innerWidth < 768;
      const ballCount = isMobile ? 54 : 96;
      const isBlack = false;
      const ROLES = ["pastel", "light", "medium", "deep", "glass"];
      const curPal = {
        pastel: new THREE.Color(), light: new THREE.Color(), medium: new THREE.Color(),
        deep: new THREE.Color(), glass: new THREE.Color()
      };
      for (const role of ROLES) curPal[role].copy(palette[role]);

      const sphereGeometry = new THREE.SphereGeometry(1, 48, 48);
      const balls = [];
      for (let i = 0; i < ballCount; i++) {
        let radius = .33;
        const rand = Math.random();
        if (rand < .3) radius = .27 + Math.random() * .12;
        else if (rand < .8) radius = .42 + Math.random() * .18;
        else radius = .66 + Math.random() * .21;
        const mass = Math.pow(radius, 3);
        let chosenColor = palette.medium;
        let color = palette.medium;
        let sphereMat;
        let role = "medium";
        const isGlass = Math.random() < .22 && !isBlack;
        if (isGlass) {
          sphereMat = new THREE.MeshPhysicalMaterial({
            color: palette.glass, roughness: .08, metalness: 0,
            clearcoat: 1, clearcoatRoughness: .03, transmission: .95,
            ior: 1.485, thickness: 2.2, specularColor: new THREE.Color("#ffffff"),
            specularIntensity: 1, attenuationColor: palette.pastel, attenuationDistance: 1,
            emissive: palette.glass, emissiveIntensity: .12, transparent: true
          });
          color = palette.glass;
          role = "glass";
        } else {
          const colorRand = Math.random();
          if (colorRand < .25) { chosenColor = palette.pastel; role = "pastel"; }
          else if (colorRand < .55) { chosenColor = palette.light; role = "light"; }
          else if (colorRand < .85) { chosenColor = palette.medium; role = "medium"; }
          else { chosenColor = palette.deep; role = "deep"; }
          sphereMat = new THREE.MeshPhysicalMaterial({
            color: chosenColor, roughness: .44, metalness: 0,
            clearcoat: .24, clearcoatRoughness: .35,
            emissive: isBlack ? new THREE.Color("#000000") : chosenColor,
            emissiveIntensity: isBlack ? 0 : .08, transparent: true
          });
          color = chosenColor;
        }
        const group = new THREE.Group();
        const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMat);
        sphereMesh.scale.setScalar(radius);
        sphereMesh.castShadow = true;
        sphereMesh.receiveShadow = true;
        group.add(sphereMesh);
        scene.add(group);
        balls.push({
          id: i, radius, mass, position: new THREE.Vector3(0, 0, 0),
          velocity: new THREE.Vector3(), meshGroup: group, sphere: sphereMesh,
          material: sphereMat, role, isGlass, visualScale: radius, color,
          restPosition: new THREE.Vector3(0, 0, 0), shapeTarget: new THREE.Vector3(),
          angleY: Math.random() * Math.PI * 2, angleZ: .1 + Math.random() * .45
        });
      }
      const meanRadius = balls.reduce((sum, b) => sum + b.radius, 0) / balls.length;
      let shapeScale = 1;
      const inHeart = (x, y) => {
        const a = x * x + y * y - 1;
        return a * a * a - x * x * y * y * y <= 0;
      };
      const assignHeartTargets = () => {
        const S = Math.min(viewportWidth * .30, viewportHeight * .27);
        const baseCY = -viewportHeight * .03;
        shapeScale = Math.max(.3, Math.min(1, (S * .45 / 2.3) / meanRadius));
        for (let i = 0; i < balls.length; i++) {
          let x = 0, y = 0, tries = 0;
          do {
            x = (Math.random() * 2 - 1) * 1.25;
            y = Math.random() * 2.55 - 1.4;
            tries++;
          } while (!inHeart(x, y) && tries < 60);
          balls[i].shapeTarget.set(x * S, (y + .12) * S + baseCY, (Math.random() - .5) * .35);
        }
      };
      assignHeartTargets();
      const scatterFar = withInwardVelocity => {
        const R = Math.max(viewportWidth, viewportHeight) * 1.5;
        for (const b of balls) {
          const a = Math.random() * Math.PI * 2;
          const px = Math.cos(a) * R * 1.25;
          const py = Math.sin(a) * R * .85;
          const pz = (Math.random() - .5) * 4;
          b.position.set(px, py, pz);
          b.meshGroup.position.copy(b.position);
          if (withInwardVelocity) b.velocity.set(-px, -py, -pz).normalize().multiplyScalar(.08 + Math.random() * .05);
          else b.velocity.set(0, 0, 0);
        }
      };
      scatterFar(false);
      const params = { gravity: 0, rebound: -.3, mouseRepelForce: .05, mouseRepelRadius: 4.4, damping: .91, centerAttractForce: .0035, bounciness: .02 };
      const mouseProjVec = new THREE.Vector3();
      const mouseWorld3D = new THREE.Vector3();
      const updateMouse3D = () => {
        mouseProjVec.set(mousePos.x, mousePos.y, .5);
        mouseProjVec.unproject(camera);
        const dir = mouseProjVec.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        mouseWorld3D.copy(camera.position).add(dir.multiplyScalar(distance));
      };
      const animationClock = new THREE.Clock();
      let localStarted = false;
      let entranceStart = 0;
      let reportedReady = false;
      const diffVec = new THREE.Vector3();
      const collideDiff = new THREE.Vector3();
      const relVel = new THREE.Vector3();
      const deltaPos = new THREE.Vector3();
      const rotAxis = new THREE.Vector3();
      const prevMouseWorld = new THREE.Vector3();
      let mouseSpeed = 0;
      let animationFrameId = 0;
      let destroyed = false;

      const simulateAndRender = () => {
        if (destroyed) return;
        animationFrameId = requestAnimationFrame(simulateAndRender);
        const time = animationClock.getElapsedTime();
        animationClock.getDelta();
        updateMouse3D();
        const ctrl = control;
        if (ctrl.started && !localStarted) {
          localStarted = true;
          entranceStart = time;
          scatterFar(true);
        }
        if (!localStarted) {
          renderer.render(scene, camera);
          if (!reportedReady) { reportedReady = true; onSceneReady(); }
          return;
        }
        const progress = ctrl.progress;
        const heroF = 1 - smoothstep(.30, .80, progress);
        const dropRaw = smoothstep(.40, .95, progress);
        const flyF = smoothstep(2.7, 3.45, progress);
        const shapeF = smoothstep(1.40, 2.05, progress) * (1 - smoothstep(2.55, 3.0, progress));
        const dropF = dropRaw * (1 - smoothstep(1.25, 1.75, progress));
        hemiLight.groundColor.copy(curPal.medium);
        const entranceT = easeOutCubic(clamp01((time - entranceStart) / 2.2));
        const attractionBoost = lerp(7.5, 1, entranceT);
        const isMouseInteracting = Math.abs(mousePos.x) < .99 || Math.abs(mousePos.y) < .99;
        mouseSpeed = isMouseInteracting ? mouseWorld3D.distanceTo(prevMouseWorld) : 0;
        if (mouseSpeed > 3) mouseSpeed = 3;
        prevMouseWorld.copy(mouseWorld3D);
        let damping = .91;
        damping = lerp(damping, .992, dropF);
        damping = lerp(damping, .90, shapeF);
        damping = lerp(damping, .985, flyF);
        const camZ = camera.position.z;
        const clusterActive = Math.max(heroF, entranceT < 1 ? 1 : 0);

        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          if (heroF > .01) {
            b.velocity.x += Math.sin(time * .4 + b.id * 1.5) * .0004 * b.radius * heroF;
            b.velocity.y += Math.cos(time * .5 + b.id * 1.2) * .0004 * b.radius * heroF;
            b.velocity.z += Math.sin(time * .35 + b.id) * .0001 * heroF;
          }
          const clusterStrength = params.centerAttractForce * attractionBoost * clusterActive;
          if (clusterStrength > .00001) {
            b.velocity.x += (0 - b.position.x) * clusterStrength * .38;
            b.velocity.y += (0 - b.position.y) * clusterStrength * 1.85;
            b.velocity.z += (0 - b.position.z) * clusterStrength * 1.8;
          }
          if (dropF > .001) b.velocity.y -= .011 * dropF;
          if (shapeF > .001) {
            const k = .06 * shapeF;
            b.velocity.x += (b.shapeTarget.x - b.position.x) * k;
            b.velocity.y += (b.shapeTarget.y - b.position.y) * k;
            b.velocity.z += (b.shapeTarget.z - b.position.z) * k;
          }
          if (flyF > .001) {
            const stagger = (b.id * .6180339887) % 1;
            const local = smoothstep(stagger * .55, stagger * .55 + .45, flyF);
            b.velocity.z += .05 * local;
            b.velocity.x += b.position.x * .006 * local;
            b.velocity.y += b.position.y * .006 * local;
          }
          if (isMouseInteracting) {
            diffVec.subVectors(b.position, mouseWorld3D);
            const rawDist = diffVec.length();
            const down = mousePos.isDown;
            const activeRepelRadius = down ? params.mouseRepelRadius * 1.4 : params.mouseRepelRadius;
            const activeRepelForce = down ? params.mouseRepelForce * 1.7 : params.mouseRepelForce;
            if (rawDist < activeRepelRadius && rawDist > .0001) {
              const ratio = rawDist / activeRepelRadius;
              const smoothFactor = 1 - ratio * ratio * (3 - 2 * ratio);
              const speedBoost = 1 + mouseSpeed * 3.2;
              const push = smoothFactor * activeRepelForce * speedBoost;
              diffVec.normalize();
              diffVec.z *= .12;
              diffVec.normalize();
              b.velocity.addScaledVector(diffVec, push);
            }
          }
          b.velocity.multiplyScalar(damping);
          b.position.addScaledVector(b.velocity, 1);
          const c = b.isGlass ? curPal.glass : curPal[b.role];
          b.material.color.copy(c);
          if (!isBlack) b.material.emissive.copy(c);
          b.material.opacity = flyF > .001 ? 1 - smoothstep(camZ - 2.6, camZ - .3, b.position.z) : 1;
          const targetVis = b.radius * (1 - (1 - shapeScale) * shapeF);
          b.visualScale += (targetVis - b.visualScale) * .12;
          b.sphere.scale.setScalar(b.visualScale);
        }

        const collideScale = .28 * (1 - .93 * shapeF) * (1 - flyF);
        const subSteps = 4;
        for (let step = 0; step < subSteps; step++) {
          for (let i = 0; i < balls.length; i++) {
            for (let j = i + 1; j < balls.length; j++) {
              const b1 = balls[i], b2 = balls[j];
              collideDiff.subVectors(b2.position, b1.position);
              const dist = collideDiff.length();
              const minDist = b1.visualScale + b2.visualScale;
              if (dist < minDist && dist > .001) {
                const overlap = minDist - dist;
                collideDiff.multiplyScalar(1 / dist);
                const totalMass = b1.mass + b2.mass;
                const ratio1 = b2.mass / totalMass;
                const ratio2 = b1.mass / totalMass;
                b1.position.addScaledVector(collideDiff, -overlap * ratio1 * collideScale);
                b2.position.addScaledVector(collideDiff, overlap * ratio2 * collideScale);
                relVel.subVectors(b2.velocity, b1.velocity);
                const velAlongNormal = relVel.dot(collideDiff);
                if (velAlongNormal < -.0001) {
                  const impulse = -(1 + params.bounciness) * velAlongNormal / (1 / b1.mass + 1 / b2.mass);
                  b1.velocity.addScaledVector(collideDiff, -impulse / b1.mass);
                  b2.velocity.addScaledVector(collideDiff, impulse / b2.mass);
                }
              }
            }
          }
        }
        const borderPad = .2;
        const xBound = viewportWidth / 2 - borderPad;
        const topY = viewportHeight / 2 - .05;
        const floorY = -viewportHeight / 2 + .05;
        const zBound = 2;
        const restitution = .30 + .35 * dropF;
        const contain = flyF < .5;
        const zContain = flyF < .02;
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          const r = b.visualScale;
          if (contain) {
            if (b.position.x < -xBound - r) { b.position.x = -xBound - r; b.velocity.x *= params.rebound; }
            else if (b.position.x > xBound + r) { b.position.x = xBound + r; b.velocity.x *= params.rebound; }
            if (b.position.y - r < floorY) {
              b.position.y = floorY + r;
              if (b.velocity.y < 0) b.velocity.y = -b.velocity.y * restitution;
              if (dropF > .3) { b.velocity.x *= .86; b.velocity.z *= .86; }
            }
            if (b.position.y + r > topY) {
              b.position.y = topY - r;
              if (b.velocity.y > 0) b.velocity.y *= params.rebound;
            }
          }
          if (zContain) {
            if (b.position.z < -zBound) { b.position.z = -zBound; b.velocity.z *= params.rebound; }
            else if (b.position.z > zBound) { b.position.z = zBound; b.velocity.z *= params.rebound; }
          }
          deltaPos.copy(b.position).sub(b.meshGroup.position);
          if (deltaPos.lengthSq() > .000001) {
            rotAxis.set(deltaPos.y, -deltaPos.x, 0).normalize();
            const rotAngle = (deltaPos.length() / b.radius) * .95;
            b.meshGroup.rotateOnWorldAxis(rotAxis, rotAngle);
          }
          b.meshGroup.position.copy(b.position);
        }
        renderer.render(scene, camera);
        if (!reportedReady) { reportedReady = true; onSceneReady(); }
      };
      simulateAndRender();

      const handleResize = () => {
        if (destroyed) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        updateFrustumBounds();
        assignHeartTargets();
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      return {
        destroy() {
          if (destroyed) return;
          destroyed = true;
          cancelAnimationFrame(animationFrameId);
          resizeObserver.disconnect();
          for (const ball of balls) {
            ball.material.dispose();
            scene.remove(ball.meshGroup);
          }
          sphereGeometry.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
        }
      };
    }

    createScene();
    updateScrollProgress();
}
