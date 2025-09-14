/**
 * Enhanced Globe Markers with WebSocket Integration and Accessibility
 * Features: Real-time flight tracking, keyboard navigation, ARIA support
 */
import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * Convert lat/lon to a Vector3 on a sphere of radius r.
 */
function latLonToVector3(lat, lon, r = 2.02) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Great-circle points calculation with enhanced smoothing
 */
function greatCirclePoints(fromV, toV, segments = 120) {
  const points = [];
  const axis = new THREE.Vector3().crossVectors(fromV, toV).normalize();
  const angle = fromV.angleTo(toV);
  
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const q = new THREE.Quaternion().setFromAxisAngle(axis, angle * t);
    const p = fromV.clone().applyQuaternion(q).normalize().multiplyScalar(fromV.length());
    points.push(p);
  }
  return points;
}

/**
 * Create enhanced flight arc with gradient colors and animations
 */
function createFlightArc(points, color = 0x36b2ff, opacity = 0.7) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  // Create gradient colors along the arc
  const colors = [];
  const mainColor = new THREE.Color(color);
  
  for (let i = 0; i < points.length; i++) {
    const t = i / (points.length - 1);
    const alpha = Math.sin(t * Math.PI) * opacity;
    colors.push(mainColor.r, mainColor.g, mainColor.b);
  }
  
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  
  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: opacity,
    linewidth: 2
  });
  
  return new THREE.Line(geometry, material);
}

/**
 * Create enhanced airplane sprite with better visibility
 */
function createPlaneSprite(color = '#ffffff') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  // Enhanced airplane design
  ctx.fillStyle = color;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  
  // Main body
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.5, size * 0.4, size * 0.1, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  
  // Wings
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.5, size * 0.15, size * 0.35, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  
  // Nose
  ctx.beginPath();
  ctx.moveTo(size * 0.9, size * 0.5);
  ctx.lineTo(size * 0.7, size * 0.45);
  ctx.lineTo(size * 0.7, size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ 
    map: tex, 
    transparent: true, 
    opacity: 0.9,
    depthTest: false
  });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(0.15, 0.15, 0.15);
  spr.renderOrder = 999;
  return spr;
}

/**
 * Enhanced initGlobeMarkers with WebSocket support and accessibility
 */
export function initGlobeMarkers({ scene, camera, renderer, globeGroup, controls, uiPanelCallback }) {
  const markerGroup = new THREE.Group();
  const arcGroup = new THREE.Group();
  const planeGroup = new THREE.Group();
  
  scene.add(markerGroup);
  scene.add(arcGroup);
  scene.add(planeGroup);

  // Enhanced raycaster for better precision
  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.1;
  const mouse = new THREE.Vector2();

  // Enhanced city data
  const cities = [
    { 
      id: 'nyc', 
      name: 'New York, USA', 
      lat: 40.7128, 
      lon: -74.0060, 
      summary: 'The city that never sleeps. Broadway shows, Central Park, and iconic skyline.',
      timezone: 'EST',
      population: '8.4M'
    },
    { 
      id: 'lon', 
      name: 'London, UK', 
      lat: 51.5074, 
      lon: -0.1278, 
      summary: 'Historic capital with royal palaces, museums, and afternoon tea culture.',
      timezone: 'GMT',
      population: '9.0M'
    },
    { 
      id: 'tyo', 
      name: 'Tokyo, Japan', 
      lat: 35.6895, 
      lon: 139.6917, 
      summary: 'Neon-lit metropolis blending ancient traditions with futuristic technology.',
      timezone: 'JST',
      population: '14M'
    },
    { 
      id: 'syd', 
      name: 'Sydney, Australia', 
      lat: -33.8688, 
      lon: 151.2093, 
      summary: 'Harbour city with Opera House, beaches, and laid-back lifestyle.',
      timezone: 'AEDT',
      population: '5.3M'
    },
    {
      id: 'par',
      name: 'Paris, France',
      lat: 48.8566,
      lon: 2.3522,
      summary: 'City of Light with iconic Eiffel Tower, art museums, and café culture.',
      timezone: 'CET',
      population: '2.2M'
    },
    {
      id: 'dub',
      name: 'Dubai, UAE',
      lat: 25.2048,
      lon: 55.2708,
      summary: 'Modern oasis with towering skyscrapers, luxury shopping, and desert adventures.',
      timezone: 'GST',
      population: '3.5M'
    }
  ];

  // Enhanced marker materials
  const markerGeom = new THREE.SphereGeometry(0.05, 16, 16);
  const markerMat = new THREE.MeshStandardMaterial({ 
    color: 0xffcc00, 
    emissive: 0x332200, 
    metalness: 0.3, 
    roughness: 0.4,
    transparent: true,
    opacity: 0.9
  });

  const markersById = {};
  const markerElements = []; // For keyboard navigation

  // Create enhanced markers with accessibility
  cities.forEach((city, index) => {
    const pos = latLonToVector3(city.lat, city.lon, 2.02);
    const mesh = new THREE.Mesh(markerGeom, markerMat.clone());
    mesh.position.copy(pos);
    mesh.name = `marker-${city.id}`;
    mesh.userData = { 
      id: city.id, 
      meta: city,
      tabIndex: index,
      accessible: true
    };
    
    // Add pulsing animation
    gsap.to(mesh.scale, {
      x: 1.3, y: 1.3, z: 1.3,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut",
      delay: index * 0.2
    });
    
    markerGroup.add(mesh);
    markersById[city.id] = mesh;
    markerElements.push(mesh);
  });

  // WebSocket connection for real-time flights
  let ws = null;
  const activeFlights = new Map();
  let wsRetryCount = 0;
  const maxRetries = 5;

  function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    try {
      ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('🌐 Connected to flight tracking server');
        wsRetryCount = 0;
        
        // Request current flights
        ws.send(JSON.stringify({ type: 'request_flights' }));
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleFlightMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onclose = (event) => {
        console.log('WebSocket connection closed:', event.code);
        
        // Attempt to reconnect
        if (wsRetryCount < maxRetries) {
          wsRetryCount++;
          console.log(`Attempting to reconnect... (${wsRetryCount}/${maxRetries})`);
          setTimeout(connectWebSocket, 2000 * wsRetryCount);
        }
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
    }
  }

  // Handle incoming flight messages
  function handleFlightMessage(data) {
    switch (data.type) {
      case 'flight_start':
        createRealTimeFlight(data.flight);
        break;
      case 'flight_update':
        updateRealTimeFlight(data.flight);
        break;
      case 'flight_end':
        removeRealTimeFlight(data.flightId);
        break;
    }
  }

  // Create real-time flight visualization
  function createRealTimeFlight(flightData) {
    const fromMarker = markersById[flightData.from];
    const toMarker = markersById[flightData.to];
    
    if (!fromMarker || !toMarker) return;

    const from = fromMarker.position.clone().normalize().multiplyScalar(2.02);
    const to = toMarker.position.clone().normalize().multiplyScalar(2.02);
    
    // Create elevated arc path
    const basePoints = greatCirclePoints(from, to, 100);
    const maxHeight = 1.12; // Higher arc for long flights
    const elevatedPoints = basePoints.map((point, index) => {
      const t = index / (basePoints.length - 1);
      const elevation = Math.sin(t * Math.PI) * maxHeight;
      return point.clone().normalize().multiplyScalar(2.02 + elevation);
    });

    // Create flight arc
    const arc = createFlightArc(elevatedPoints, parseInt(flightData.color?.replace('#', '0x') || '0x36b2ff'), 0.8);
    arc.userData = { 
      flightId: flightData.id, 
      type: 'flight_arc',
      flightData: flightData
    };
    arcGroup.add(arc);

    // Create airplane sprite
    const plane = createPlaneSprite(flightData.color || '#ffffff');
    plane.userData = { 
      flightId: flightData.id, 
      type: 'flight_plane',
      flightData: flightData,
      path: elevatedPoints,
      progress: flightData.progress || 0
    };
    planeGroup.add(plane);

    activeFlights.set(flightData.id, {
      arc: arc,
      plane: plane,
      data: flightData,
      path: elevatedPoints
    });

    // Add flight info to UI (optional)
    console.log(`✈️ Flight ${flightData.flightNumber} from ${flightData.from} to ${flightData.to}`);
  }

  // Update real-time flight position
  function updateRealTimeFlight(flightData) {
    const flight = activeFlights.get(flightData.id);
    if (!flight) return;

    flight.data = flightData;
    flight.plane.userData.flightData = flightData;
  }

  // Remove completed flight
  function removeRealTimeFlight(flightId) {
    const flight = activeFlights.get(flightId);
    if (!flight) return;

    // Animate out
    gsap.to(flight.arc.material, {
      opacity: 0,
      duration: 1,
      onComplete: () => {
        arcGroup.remove(flight.arc);
        flight.arc.geometry.dispose();
        flight.arc.material.dispose();
      }
    });

    gsap.to(flight.plane.material, {
      opacity: 0,
      duration: 1,
      onComplete: () => {
        planeGroup.remove(flight.plane);
        flight.plane.material.map.dispose();
        flight.plane.material.dispose();
      }
    });

    activeFlights.delete(flightId);
    console.log(`🛬 Flight ${flightId} completed`);
  }

  // Initialize WebSocket connection
  connectWebSocket();

  // Enhanced tooltip system
  let tooltip = null;
  function ensureTooltip() {
    if (tooltip) return tooltip;
    
    tooltip = document.createElement('div');
    tooltip.className = 'globe-marker-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.setAttribute('aria-live', 'polite');
    
    Object.assign(tooltip.style, {
      position: 'fixed',
      zIndex: '9999',
      pointerEvents: 'none',
      fontFamily: 'Poppins, system-ui, sans-serif',
      padding: '12px 16px',
      background: 'rgba(0,0,0,0.85)',
      color: '#ffffff',
      borderRadius: '12px',
      fontSize: '14px',
      lineHeight: '1.4',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.1)',
      transform: 'translateY(-6px)',
      opacity: '0',
      transition: 'opacity 0.15s ease, transform 0.15s ease',
      maxWidth: '280px'
    });
    
    document.body.appendChild(tooltip);
    return tooltip;
  }

  // Keyboard navigation state
  let focusedMarkerIndex = -1;
  let keyboardMode = false;

  // Enhanced interaction handlers
  function onPointerMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    
    if (!keyboardMode) {
      updateTooltip();
    }
  }

  function onClick(e) {
    if (keyboardMode) return;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(markerElements);
    
    if (intersects.length > 0) {
      const obj = intersects[0].object;
      activateMarker(obj);
    }
  }

  function onKeyDown(e) {
    if (!['Tab', 'Enter', ' ', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    
    keyboardMode = true;
    e.preventDefault();
    
    switch (e.key) {
      case 'Tab':
        if (e.shiftKey) {
          focusedMarkerIndex = Math.max(-1, focusedMarkerIndex - 1);
        } else {
          focusedMarkerIndex = Math.min(markerElements.length - 1, focusedMarkerIndex + 1);
        }
        updateKeyboardFocus();
        break;
        
      case 'ArrowUp':
      case 'ArrowDown':
        const direction = e.key === 'ArrowUp' ? -1 : 1;
        focusedMarkerIndex = Math.max(0, Math.min(markerElements.length - 1, focusedMarkerIndex + direction));
        updateKeyboardFocus();
        break;
        
      case 'Enter':
      case ' ':
        if (focusedMarkerIndex >= 0 && focusedMarkerIndex < markerElements.length) {
          activateMarker(markerElements[focusedMarkerIndex]);
        }
        break;
        
      case 'Escape':
        focusedMarkerIndex = -1;
        updateKeyboardFocus();
        break;
    }
  }

  function updateKeyboardFocus() {
    // Remove previous focus
    markerElements.forEach(marker => {
      marker.material.emissive.setHex(0x332200);
      marker.scale.set(1, 1, 1);
    });
    
    // Apply new focus
    if (focusedMarkerIndex >= 0 && focusedMarkerIndex < markerElements.length) {
      const marker = markerElements[focusedMarkerIndex];
      marker.material.emissive.setHex(0x00ff88);
      marker.scale.set(1.5, 1.5, 1.5);
      
      // Update tooltip for keyboard users
      const meta = marker.userData.meta;
      const tp = ensureTooltip();
      tp.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 4px;">${meta.name}</div>
        <div style="font-size: 12px; opacity: 0.8;">${meta.summary}</div>
        <div style="font-size: 11px; margin-top: 6px; opacity: 0.6;">Press Enter to explore</div>
      `;
      tp.style.left = '50%';
      tp.style.top = '20%';
      tp.style.transform = 'translateX(-50%) translateY(0)';
      tp.style.opacity = '1';
      
      // Announce to screen readers
      tp.setAttribute('aria-label', `${meta.name}. ${meta.summary}. Press Enter to explore.`);
    } else {
      if (tooltip) {
        tooltip.style.opacity = '0';
      }
    }
  }

  function updateTooltip() {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(markerElements);
    
    if (intersects.length > 0) {
      const obj = intersects[0].object;
      const meta = obj.userData.meta;
      const tp = ensureTooltip();
      
      tp.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 4px;">${meta.name}</div>
        <div style="font-size: 12px; opacity: 0.8;">${meta.summary}</div>
        <div style="font-size: 11px; margin-top: 6px; color: #ffa500;">
          Population: ${meta.population} • ${meta.timezone}
        </div>
      `;
      
      // Position tooltip near cursor
      const x = Math.min(window.innerWidth - 300, Math.max(20, e?.clientX || window.innerWidth * 0.5));
      const y = Math.min(window.innerHeight - 100, Math.max(20, (e?.clientY || window.innerHeight * 0.3) - 60));
      
      tp.style.left = `${x}px`;
      tp.style.top = `${y}px`;
      tp.style.opacity = '1';
      tp.style.transform = 'translateY(0)';
      
      document.body.style.cursor = 'pointer';
    } else {
      if (tooltip) {
        tooltip.style.opacity = '0';
        tooltip.style.transform = 'translateY(-6px)';
      }
      document.body.style.cursor = 'default';
    }
  }

  function activateMarker(marker) {
    const meta = marker.userData.meta;
    
    // Animate camera to marker
    const dest = marker.position.clone().multiplyScalar(1.6);
    
    gsap.to(camera.position, {
      x: dest.x, 
      y: dest.y, 
      z: dest.z,
      duration: 2,
      ease: 'power2.inOut',
      onUpdate: () => {
        camera.lookAt(0, 0, 0);
      },
      onComplete: () => {
        if (typeof uiPanelCallback === 'function') {
          uiPanelCallback(meta);
        }
      }
    });
    
    // Visual feedback
    gsap.to(marker.scale, {
      x: 2, y: 2, z: 2,
      duration: 0.3,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out'
    });
  }

  // Event listeners
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('click', onClick, { passive: true });
  window.addEventListener('keydown', onKeyDown, { passive: false });

  // Animation update loop
  function update(delta) {
    // Update real-time flights
    activeFlights.forEach((flight, flightId) => {
      const plane = flight.plane;
      const flightData = flight.data;
      const path = flight.path;
      
      if (!path || path.length === 0) return;
      
      // Update position based on server data
      const progress = flightData.progress || 0;
      const pathIndex = Math.floor(progress * (path.length - 1));
      const nextIndex = Math.min(pathIndex + 1, path.length - 1);
      const localProgress = (progress * (path.length - 1)) - pathIndex;
      
      if (pathIndex < path.length && nextIndex < path.length) {
        const currentPos = path[pathIndex];
        const nextPos = path[nextIndex];
        const interpolatedPos = currentPos.clone().lerp(nextPos, localProgress);
        
        plane.position.copy(interpolatedPos);
        
        // Orient plane toward flight direction
        if (pathIndex < path.length - 1) {
          const direction = nextPos.clone().sub(currentPos).normalize();
          plane.lookAt(plane.position.clone().add(direction));
        }
      }
    });
    
    // Rotate markers for visibility
    markerElements.forEach(marker => {
      marker.rotation.y += 0.01;
    });
  }

  // Public API
  return {
    update,
    addMarker: (meta) => {
      if (!meta || !meta.id) return;
      const pos = latLonToVector3(meta.lat, meta.lon, 2.02);
      const mesh = new THREE.Mesh(markerGeom, markerMat.clone());
      mesh.position.copy(pos);
      mesh.name = `marker-${meta.id}`;
      mesh.userData = { id: meta.id, meta, accessible: true };
      markerGroup.add(mesh);
      markersById[meta.id] = mesh;
      markerElements.push(mesh);
      return mesh;
    },
    
    addFlightArc: (fromId, toId, opts = {}) => {
      const color = opts.color || 0x36b2ff;
      if (!markersById[fromId] || !markersById[toId]) return null;
      
      const from = markersById[fromId].position.clone().normalize().multiplyScalar(2.02);
      const to = markersById[toId].position.clone().normalize().multiplyScalar(2.02);
      const pts = greatCirclePoints(from, to, 120);
      const mid = pts[Math.floor(pts.length/2)].clone().multiplyScalar(1.08);
      const uplifted = greatCirclePoints(from, mid, 60).concat(greatCirclePoints(mid, to, 60).slice(1));
      const arc = createFlightArc(uplifted, color, 0.7);
      arcGroup.add(arc);
      
      const plane = createPlaneSprite();
      scene.add(plane);
      return arc;
    },
    
    getActiveFlights: () => activeFlights.size,
    
    resetView: () => {
      gsap.to(camera.position, {
        x: 0, y: 0, z: 5,
        duration: 1.5,
        ease: 'power2.inOut'
      });
      focusedMarkerIndex = -1;
      keyboardMode = false;
      updateKeyboardFocus();
    },
    
    dispose: () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      
      if (ws) {
        ws.close();
      }
      
      if (tooltip) {
        document.body.removeChild(tooltip);
      }
      
      scene.remove(markerGroup);
      scene.remove(arcGroup);
      scene.remove(planeGroup);
    }
  };
}