import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { INNER_RADIUS, START, STEP, TEXT_GAP, TEXT_SIZE, VIEW_ASIDE, HANG_HEIGHT, WALL_HEIGHT, WALL_RADIUS, alongWall, arcOf, distanceFor, focusView, hang, onCircle, railView } from './layout';
import { loadPrintFonts, makePrint, makeSign, makeWallText, makeWallTitle } from './prints';

const BLACK = '#030303';
const SCREEN = 1.92; // the width of a screen; its height follows the picture

/** A texture drawn once on a small canvas. */
const drawTexture = (paint) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  paint(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/** A soft round spill of light. */
const useGlow = (inner, outer) =>
  useMemo(
    () =>
      drawTexture((ctx) => {
        const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, inner);
        g.addColorStop(1, outer);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }),
    [inner, outer]
  );

/** The cone of a projector: narrow at the top, widening and fading as it falls. */
const useBeam = () =>
  useMemo(
    () =>
      drawTexture((ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, 'rgba(255,246,228,0.22)');
        g.addColorStop(1, 'rgba(255,246,228,0)');
        ctx.filter = 'blur(10px)';
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(116, 0);
        ctx.lineTo(140, 0);
        ctx.lineTo(236, 256);
        ctx.lineTo(20, 256);
        ctx.fill();
      }),
    []
  );

/** The black hall: two curved walls and a floor polished enough to carry the screens' light. */
function Hall({ count, reflect }) {
  const arc = useMemo(() => arcOf(count), [count]);
  // three's cylinders and rings measure their angle from another axis: these turn ours into theirs
  const cylStart = arc.from + Math.PI;
  const ringStart = arc.from + Math.PI / 2;
  return (
    <group>
      <mesh position={[0, WALL_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[WALL_RADIUS + 0.06, WALL_RADIUS + 0.06, WALL_HEIGHT, 160, 1, true, cylStart, arc.length]} />
        <meshBasicMaterial color={BLACK} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, WALL_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[INNER_RADIUS, INNER_RADIUS, WALL_HEIGHT, 96, 1, true, cylStart, arc.length]} />
        <meshBasicMaterial color={BLACK} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[INNER_RADIUS, WALL_RADIUS + 0.1, 160, 1, ringStart, arc.length]} />
        {reflect ? (
          <MeshReflectorMaterial color="#0a0a0a" roughness={0.6} metalness={0.4} mirror={0.8} blur={[300, 90]} mixBlur={1} mixStrength={3} resolution={1024} depthScale={0.8} minDepthThreshold={0.5} maxDepthThreshold={1.4} />
        ) : (
          <meshBasicMaterial color="#080808" />
        )}
      </mesh>
      {/* a thin line of light along the foot of the wall, leading the way round */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[WALL_RADIUS - 0.01, WALL_RADIUS - 0.01, 0.015, 160, 1, true, cylStart, arc.length]} />
        <meshBasicMaterial color="#6d6a64" side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** The picture on a screen: black and white and dim until it is being watched, then up into colour. */
function Screen({ map, size, lit, dim, picked }) {
  const tone = useRef({ value: lit() ? 1 : 0 });
  const shade = useRef({ value: 1 });
  const grade = useCallback((shader) => {
    shader.uniforms.uTone = tone.current;
    shader.uniforms.uShade = shade.current;
    shader.fragmentShader = `uniform float uTone;\nuniform float uShade;\n${shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\nfloat grey = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));\ndiffuseColor.rgb = mix(vec3(grey * 0.4), diffuseColor.rgb, uTone) * uShade;'
    )}`;
  }, []);
  useFrame((_, dt) => {
    tone.current.value = THREE.MathUtils.damp(tone.current.value, !dim && (picked || lit()) ? 1 : 0, 3.5, dt);
    shade.current.value = THREE.MathUtils.damp(shade.current.value, dim ? 0.12 : 1, 5, dt);
  });
  return (
    <mesh position={[0, 0, 0.032]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} onBeforeCompile={grade} />
    </mesh>
  );
}

/** A work without a picture gets a title card drawn for it. */
function Card({ work, number, lit, dim, picked }) {
  const drawn = useMemo(() => makePrint(work, number), [work, number]);
  useEffect(() => () => drawn.dispose(), [drawn]);
  return <Screen map={drawn} size={[SCREEN, SCREEN / 1.6]} lit={lit} dim={dim} picked={picked} />;
}

/** The work's picture; while the visitor stands in front of it and it has a demo, the demo plays in its place. */
function Picture({ src, video, playing, lit, dim, picked }) {
  const still = useTexture(src);
  const [moving, setMoving] = useState(null);
  useEffect(() => {
    still.colorSpace = THREE.SRGBColorSpace;
    still.anisotropy = 8;
  }, [still]);
  useEffect(() => {
    if (!video || !playing) return undefined;
    const el = document.createElement('video');
    Object.assign(el, { src: video, muted: true, loop: true, playsInline: true, preload: 'auto' });
    let texture = null;
    const show = () => {
      texture = new THREE.VideoTexture(el);
      texture.colorSpace = THREE.SRGBColorSpace;
      setMoving(texture);
    };
    el.addEventListener('playing', show, { once: true });
    el.play()?.catch(() => {});
    return () => {
      el.removeEventListener('playing', show);
      el.pause();
      el.removeAttribute('src');
      el.load();
      texture?.dispose();
      setMoving(null);
    };
  }, [video, playing]);
  const map = moving ?? still;
  // a demo is 16:10 like the pictures it was recorded beside; a wider picture keeps its own shape until the demo starts
  const ratio = moving ? 1.6 : still.image.width / still.image.height;
  return <Screen key={map.uuid} map={map} size={[SCREEN, SCREEN / ratio]} lit={lit} dim={dim} picked={picked} />;
}

/**
 * One work on the wall: a screen under a beam from the projector, its words beside it. Pointing at it brings it forward;
 * choosing it sends the camera to stand in front of it, and once there the words lead on to the case study.
 */
function Work({ work, index, total, focused, dim, picked, onPick, onOpen, beam, halo, rail, labels }) {
  const { position, rotationY } = hang(index);
  const fw = SCREEN + 0.06;
  const [hovered, setHovered] = useState(false);
  const [onText, setOnText] = useState(false);
  const lift = useRef();
  const text = useMemo(() => makeWallText(work, index + 1, total, labels), [work, index, total, labels]);
  useEffect(() => () => text.dispose(), [text]);
  const pointing = hovered || onText;
  // the wall curves away from a flat plane, so the text is set on the curve and the frame stands a little off the wall
  const textAt = alongWall(fw / 2 + TEXT_GAP + TEXT_SIZE[0] / 2, 0.012);
  useEffect(() => {
    document.body.style.cursor = pointing ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [pointing]);
  // the screen in front of the visitor is the one that plays in colour
  const lit = () => focused || hovered || Math.abs((rail.current.shown ?? 0) - index) < 0.55;
  useFrame((_, dt) => {
    if (!lift.current) return;
    const goal = hovered || focused ? 0.06 : 0;
    lift.current.position.z = THREE.MathUtils.damp(lift.current.position.z, goal, 8, dt);
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 0, 0.05]}>
        {/* the light spilling round the screen, and the projector's beam down onto it */}
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[fw * 2, 2.6]} />
          <meshBasicMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh position={[0, (WALL_HEIGHT - HANG_HEIGHT) / 2, 0.2]}>
          <planeGeometry args={[fw * 1.25, WALL_HEIGHT - HANG_HEIGHT]} />
          <meshBasicMaterial map={beam} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <group
          ref={lift}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 6) return; // the end of a drag along the wall is not a choice
            onPick(index);
          }}
        >
          <Suspense fallback={null}>{work.cover ? <Picture src={work.cover} video={work.video} playing={focused && !dim} lit={lit} dim={dim} picked={picked} /> : <Card work={work} number={index + 1} lit={lit} dim={dim} picked={picked} />}</Suspense>
        </group>
      </group>
      {/* the wall text, printed on the wall: once the work is chosen, it is the way on to the case study */}
      <mesh
        position={[textAt.position[0], 0, textAt.position[1]]}
        rotation={[0, textAt.rotationY, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setOnText(true);
        }}
        onPointerOut={() => setOnText(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          if (focused) onOpen?.(index);
          else onPick(index);
        }}
      >
        <planeGeometry args={TEXT_SIZE} />
        <meshBasicMaterial map={text} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A room's sign, hung over the first of its screens. */
function RoomSign({ index, title, count }) {
  const texture = useMemo(() => makeSign(title, count), [title, count]);
  useEffect(() => () => texture.dispose(), [texture]);
  const { position, rotationY } = hang(index);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.12, 0.08]}>
        <planeGeometry args={[1.92, 0.36]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/** The title painted on the wall at the entrance, before the first work. */
function WallTitle({ words }) {
  const texture = useMemo(() => makeWallTitle(words), [words]);
  useEffect(() => () => texture.dispose(), [texture]);
  const a = START - STEP * 0.95;
  const [x, , z] = onCircle(a, WALL_RADIUS - 0.02);
  return (
    <mesh position={[x, 2.05, z]} rotation={[0, a, 0]}>
      <planeGeometry args={[3, 1.125]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

const tmpTarget = new THREE.Vector3();

/**
 * The camera: on the rail it rides the curve (`rail.current.t`, set by the section from the wheel, a drag or the keys); with a
 * work chosen it glides to stand square in front of it. The pointer turns the head a little, and before the visitor steps in
 * the camera drifts slowly along the first works by itself.
 */
function Rig({ rail, focus, drift, count }) {
  const { camera, pointer, size } = useThree();
  const fov = camera.fov;
  const look = useRef(new THREE.Vector3(...railView(0).target));
  useFrame((state, dt) => {
    if (drift) rail.current.t = 1.2 + Math.sin(state.clock.elapsedTime * 0.12) * 1.4;
    rail.current.shown = THREE.MathUtils.damp(rail.current.shown ?? rail.current.t, rail.current.t, 3.2, dt);
    // a chosen work and its wall text share the screen; a narrow screen stands further back to fit both
    const aspect = size.width / size.height;
    // a tall screen has no room for a row of screens, or for a screen and its words: it stands in front of one screen
    const chosen = focus >= 0 && focus < count;
    let view = chosen ? focusView(focus, VIEW_ASIDE, distanceFor(4.5, aspect, fov)) : railView(rail.current.shown);
    if (aspect < 1) view = focusView(chosen ? focus : rail.current.shown, 0, distanceFor(2.2, aspect, fov));
    const sink = chosen ? (aspect < 1 ? 0.12 : 0.13) : 0;
    const k = focus >= 0 ? 2.6 : 5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, view.position[0], k, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, view.position[1] - sink, k, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, view.position[2], k, dt);
    tmpTarget.set(view.target[0], view.target[1] - sink, view.target[2]);
    // the head follows the pointer a little (less when looking at one work)
    const sway = focus >= 0 ? 0.12 : 0.45;
    tmpTarget.x += pointer.x * sway;
    tmpTarget.y += pointer.y * sway * 0.5;
    look.current.lerp(tmpTarget, 1 - Math.exp(-k * dt));
    camera.lookAt(look.current);
  });
  return null;
}

/** Tells the section the hall is drawn once its first frame is out. */
function Ready({ onReady }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady?.();
  });
  return null;
}

/**
 * The screening room: a black hall that curves away to the left, every work playing on its own screen. `rail` ({ t }) is where
 * the visitor stands, `focus` the work being looked at (-1: none), `onPick(i)` is called when a work is chosen.
 */
export default function ExhibitScene({ works, rooms, tool, rail, focus, onPick, onOpen, drift, words, labels, quality = 'high', active = true, onReady }) {
  const high = quality === 'high';
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let live = true;
    loadPrintFonts().finally(() => live && setFontsReady(true));
    return () => {
      live = false;
    };
  }, []);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 42, near: 0.1, far: 60, position: railView(0).position }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={[BLACK]} />
      <fog attach="fog" args={[BLACK, 9, 30]} />
      {fontsReady && <Exhibits works={works} rooms={rooms} tool={tool} rail={rail} focus={focus} onPick={onPick} onOpen={onOpen} words={words} labels={labels} />}
      <Hall count={works.length} reflect={high} />
      {/* dust turning in the projector light */}
      <Sparkles count={high ? 260 : 90} position={[-6, 2.4, -12]} scale={[18, 4, 12]} size={1.6} speed={0.25} opacity={0.35} color="#fff6e8" />
      <Rig rail={rail} focus={focus} drift={drift} count={works.length} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}

function Exhibits({ works, rooms, tool, rail, focus, onPick, onOpen, words, labels }) {
  const beam = useBeam();
  const halo = useGlow('rgba(255,244,225,0.16)', 'rgba(255,244,225,0)');
  return (
    <>
      <WallTitle words={words} />
      {/* up close a sign would only be a strip cut off by the top of the window */}
      {focus < 0 && rooms.map((room) => (
        <RoomSign key={room.id} index={room.from} title={room.name} count={room.count} />
      ))}
      {works.map((work, i) => (
        <Work key={work.slug} work={work} index={i} total={works.length} focused={focus === i} dim={Boolean(tool) && !work.all.includes(tool)} picked={Boolean(tool) && work.all.includes(tool)} onPick={onPick} onOpen={onOpen} beam={beam} halo={halo} rail={rail} labels={labels} />
      ))}
    </>
  );
}
