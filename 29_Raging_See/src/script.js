import './style.css'
import * as THREE from 'three'
import { Clock } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'dat.gui'
import waterVertexShader from '../shader/water/vertex.glsl'
import waterFragmentShader from '../shader/water/fragment.glsl'

/**
 * Debug
 */
const gui = new dat.GUI({
  width: 500,
})
const debugObject = {
  depthColor: '#186691',
  surfaceColor: '#9bd8ff',
};

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Geometry
 */
const waterGeometry = new THREE.PlaneGeometry(2, 2, 512, 512);

/**
 * Material
 */
const waterMaterial = new THREE.ShaderMaterial({
  vertexShader: waterVertexShader,
  fragmentShader: waterFragmentShader,
  uniforms: {
    uTime: { value: 0 },

    uBigWavesUniform: { value: 0.2 },
    uBigWavesSpeed: { value: 0.75 },
    uBigWavesFrequency: { value: new THREE.Vector2(4, 1.5) },

    uSmallWavesElevation: { value: 0.15 },
    uSmallWavesFrequency: { value: 3 },
    uSmallWavesSpeed: { value: 0.2 },
    uSmallIterations: { value: 4.0 },

    uDepthColor: { value: new THREE.Color(debugObject.depthColor) },
    uSurfaceColor: { value: new THREE.Color(debugObject.surfaceColor) },
    uColorMultiplier: { value: 5 },
    uColorOffset: { value: 0.08 },
  },
});

// Debug
gui.add(waterMaterial.uniforms.uBigWavesUniform, 'value').min(0).max(1).step(0.001).name('uBigWavesUniform')
gui.add(waterMaterial.uniforms.uBigWavesFrequency.value, 'x').min(0).max(10).step(0.001).name('uBigWavesFrequencyX')
gui.add(waterMaterial.uniforms.uBigWavesFrequency.value, 'y').min(0).max(10).step(0.001).name('uBigWavesFrequencyY')
gui.add(waterMaterial.uniforms.uBigWavesSpeed, 'value').min(0).max(4).step(0.001).name('uBigWavesSpeed')
gui.add(waterMaterial.uniforms.uColorMultiplier, 'value').min(0).max(5).step(0.5).name('uColorMultiplier')

gui
  .addColor(debugObject, 'depthColor')
  .name('depthColor')
  .onChange(
    () => waterMaterial.uniforms.uDepthColor.value.set(debugObject.depthColor)
  )
gui
  .addColor(debugObject, 'surfaceColor')
  .name('surfaceColor')
  .onChange(
    () => waterMaterial.uniforms.uSurfaceColor.value.set(debugObject.surfaceColor)
  )

gui.add(waterMaterial.uniforms.uColorOffset, 'value').min(0).max(1).step(0.001).name('uColorOffset')
gui.add(waterMaterial.uniforms.uColorMultiplier, 'value').min(0).max(10).step(0.001).name('uColorMultiplier')

gui.add(waterMaterial.uniforms.uSmallIterations, 'value').min(0).max(5).step(1).name('uSmallIterations')
gui.add(waterMaterial.uniforms.uSmallWavesElevation, 'value').min(0).max(1).step(0.001).name('uSmallWavesElevation')
gui.add(waterMaterial.uniforms.uSmallWavesSpeed, 'value').min(0).max(4).step(0.001).name('uSmallWavesSpeed')
gui.add(waterMaterial.uniforms.uSmallWavesFrequency, 'value').min(0).max(30).step(0.001).name('uSmallWavesFrequency')

/**
 * Mesh
 */
const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.rotateX(- Math.PI * 0.5)

scene.add(water)


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(- 1, 1, 2)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const clock = new Clock()

const tick = () =>
{
  const elapsedTime = clock.getElapsedTime()

  // Render
  renderer.render(scene, camera);

  //Water update
  waterMaterial.uniforms.uTime.value = elapsedTime

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
}

tick();