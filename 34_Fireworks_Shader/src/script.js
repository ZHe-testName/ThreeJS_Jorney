import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import GUI from 'lil-gui'
import gsap from 'gsap'

import fireworkVertexShader from '../shader/fireworks/vertex.glsl'
import fireworkFragmentShader from '../shader/fireworks/fragment.glsl'
import { Sky } from 'three/addons/objects/Sky.js';

/**
 * Base
 */
// Debug
const gui = new GUI({ width: 340 })

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

// Loaders
const textureLoader = new THREE.TextureLoader()

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio, 2),
}
sizes.pixelRatio = Math.min(window.devicePixelRatio, 2)
sizes.resolution = new THREE.Vector2(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    sizes.resolution.set(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(sizes.pixelRatio)
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 0.1, 100)
camera.position.set(1.5, 0, 6)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(sizes.pixelRatio)

/**
 * Fireworks
 */

const textures = [
  textureLoader.load('./particles/1.png'),
  textureLoader.load('./particles/2.png'),
  textureLoader.load('./particles/3.png'),
  textureLoader.load('./particles/4.png'),
  textureLoader.load('./particles/5.png'),
  textureLoader.load('./particles/6.png'),
  textureLoader.load('./particles/7.png'),
  textureLoader.load('./particles/8.png'),
]

function createFirework(count, position, size, texture, radius, color) {
  // Geometry
  const positionArray = new Float32Array(count * 3)
  const sizesArray = new Float32Array(count)
  const timeMultiplierArray = new Float32Array(count)

  for(let i = 0; i < count; i++) {
    const i3 = i * 3

    const spherical = new THREE.Spherical(
      radius * (0.75 + Math.random() * 0.25),
      Math.random() * Math.PI,
      Math.random() * Math.PI * 2
    )
    const position = new THREE.Vector3()
    position.setFromSpherical(spherical)

    positionArray[i3] = position.x
    positionArray[i3 + 1] = position.y
    positionArray[i3 + 2] = position.z

    sizesArray[i] = Math.random()

    timeMultiplierArray[i] = 1 + Math.random()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positionArray, 3))
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizesArray, 1))
  geometry.setAttribute('aTimeMultiplier', new THREE.Float32BufferAttribute(timeMultiplierArray, 1))

  // Material
  texture.flipY = false

  const material = new THREE.ShaderMaterial({
    vertexShader: fireworkVertexShader,
    fragmentShader: fireworkFragmentShader,
    uniforms: {
      uSize: new THREE.Uniform(size),
      uResolution: new THREE.Uniform(sizes.resolution),
      uTexture: new THREE.Uniform(texture),
      uColor: new THREE.Uniform(color),
      uProgress: new THREE.Uniform(0),
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  // Points
  const firework = new THREE.Points(geometry, material)
  firework.position.copy(position)
  scene.add(firework)

  // Destroy
  const destroy = () => {
    scene.remove(firework)
    geometry.dispose()
    material.dispose()
  }

  // Animate
  gsap.to(
    material.uniforms.uProgress,
    {
      value: 1,
      duration: 3,
      ease: 'linear',
      onComplete: destroy,
    }
  )
}

const createRandomFirework = () => {
  const count = Math.round(400 + Math.random() * 1000)
  const position = new THREE.Vector3(
    (Math.random() - 0.5) * 2,
    Math.random(),
    (Math.random() - 0.5) * 2,
  )
  const size = 0.1 + Math.random() * 0.1
  const texture = textures[Math.floor(Math.random() * textures.length)]
  const radius = Math.random() + 0.5
  const color = new THREE.Color()
  color.setHSL(Math.random(), 1, 0.7)

  createFirework(count, position, size, texture, radius, color) 
}

createRandomFirework()

window.addEventListener('click', () => {
  createRandomFirework()
})

// Add Sky
const sky = new Sky();
sky.scale.setScalar( 450000 );
scene.add( sky );

const sun = new THREE.Vector3();

/// GUI

// Earth is the base, the other planets override it

const presets = {
  Earth: {
    rayleigh: 3,
    mieCoefficient: 0.025,
    mieDirectionalG: 0.7,
    mieDirectionalGSpread: 0,
    mieColor: new THREE.Color( 0.451084, 0.681483, 1.0 ),
    mieAlbedo: new THREE.Color( 1, 1, 1 ),
    absorptionScale: 1,
    absorptionColor: new THREE.Color( 0.3125, 1.0, 0.04375 ),
    sunSize: 1,
    cloudCoverage: 0.4,
    cloudDensity: 0.4,
    cloudElevation: 0.5
  },
  Mars: {
    // thin air, large butterscotch dust grains, wispy ice clouds, blue sunsets
    rayleigh: 0.05,
    mieCoefficient: 0.75,
    mieDirectionalG: 0.55,
    mieDirectionalGSpread: 0.22,
    mieColor: new THREE.Color( 1, 1, 1 ),
    mieAlbedo: new THREE.Color( 0.95, 0.6, 0.48 ),
    absorptionScale: 0,
    sunSize: 0.66,
    cloudCoverage: 0.35,
    cloudDensity: 0.05,
    cloudElevation: 0.8
  },
  Titan: {
    // dense nitrogen, orange smog under a high haze that absorbs blue
    rayleigh: 1,
    mieCoefficient: 0.5,
    mieColor: new THREE.Color( 1, 1, 1 ),
    mieAlbedo: new THREE.Color( 0.9, 0.55, 0.25 ),
    absorptionScale: 50,
    absorptionColor: new THREE.Color( 0.1, 0.4, 1.0 ),
    sunSize: 0.11,
    cloudCoverage: 0.2
  }
};

const effectController = {
  planet: 'Earth',
  elevation: 3,
  azimuth: - 150,
  exposure: 0.05,
  showSunDisc: true
};

const copy = ( value ) => value.isColor ? value.clone() : value;

for ( const key in presets.Earth ) effectController[ key ] = copy( presets.Earth[ key ] );

function applyPreset() {

  const preset = { ...presets.Earth, ...presets[ effectController.planet ] };

  for ( const key in preset ) controllers[ key ].setValue( copy( preset[ key ] ) );

  guiChanged();

}

function guiChanged() {

  const uniforms = sky.material.uniforms;
  uniforms[ 'rayleigh' ].value = effectController.rayleigh;
  uniforms[ 'mieCoefficient' ].value = effectController.mieCoefficient;
  uniforms[ 'mieDirectionalG' ].value = effectController.mieDirectionalG;
    console.log('AAAAA', uniforms[ 'mieDirectionalGSpread' ]);
  // uniforms[ 'mieDirectionalGSpread' ].value = effectController.mieDirectionalGSpread;
  // uniforms[ 'mieColor' ].value.copy( effectController.mieColor );
  // uniforms[ 'mieAlbedo' ].value.copy( effectController.mieAlbedo );
  // uniforms[ 'absorptionScale' ].value = effectController.absorptionScale;
  // uniforms[ 'absorptionColor' ].value.copy( effectController.absorptionColor );
  // uniforms[ 'cloudCoverage' ].value = effectController.cloudCoverage;
  // uniforms[ 'cloudDensity' ].value = effectController.cloudDensity;
  // uniforms[ 'cloudElevation' ].value = effectController.cloudElevation;
  // uniforms[ 'showSunDisc' ].value = effectController.showSunDisc;

  const phi = THREE.MathUtils.degToRad( 90 - effectController.elevation );
  const theta = THREE.MathUtils.degToRad( effectController.azimuth );

  sun.setFromSphericalCoords( 1, phi, theta );

  uniforms[ 'sunPosition' ].value.copy( sun );
  // uniforms[ 'sunSize' ].value = effectController.sunSize;

  renderer.toneMappingExposure = effectController.exposure;

}

const controllers = {};

gui.add( effectController, 'planet', Object.keys( presets ) ).onChange( applyPreset );
controllers.rayleigh = gui.add( effectController, 'rayleigh', 0.0, 4, 0.001 ).onChange( guiChanged );
controllers.mieCoefficient = gui.add( effectController, 'mieCoefficient', 0.0, 1, 0.001 ).onChange( guiChanged );
controllers.mieDirectionalG = gui.add( effectController, 'mieDirectionalG', 0.0, 1, 0.001 ).onChange( guiChanged );
controllers.mieDirectionalGSpread = gui.add( effectController, 'mieDirectionalGSpread', 0.0, 0.3, 0.001 ).onChange( guiChanged );
controllers.mieColor = gui.addColor( effectController, 'mieColor' ).onChange( guiChanged );
controllers.mieAlbedo = gui.addColor( effectController, 'mieAlbedo' ).onChange( guiChanged );
controllers.absorptionScale = gui.add( effectController, 'absorptionScale', 0.0, 50, 0.1 ).onChange( guiChanged );
controllers.absorptionColor = gui.addColor( effectController, 'absorptionColor' ).onChange( guiChanged );
gui.add( effectController, 'elevation', 0, 90, 0.1 ).onChange( guiChanged );
gui.add( effectController, 'azimuth', - 180, 180, 0.1 ).onChange( guiChanged );
controllers.sunSize = gui.add( effectController, 'sunSize', 0.05, 2, 0.01 ).onChange( guiChanged );
gui.add( effectController, 'exposure', 0, 1, 0.0001 ).onChange( guiChanged );
gui.add( effectController, 'showSunDisc' ).onChange( guiChanged );

const folderClouds = gui.addFolder( 'Clouds' );
controllers.cloudCoverage = folderClouds.add( effectController, 'cloudCoverage', 0, 1, 0.01 ).name( 'coverage' ).onChange( guiChanged );
controllers.cloudDensity = folderClouds.add( effectController, 'cloudDensity', 0, 1, 0.01 ).name( 'density' ).onChange( guiChanged );
controllers.cloudElevation = folderClouds.add( effectController, 'cloudElevation', 0, 1, 0.01 ).name( 'elevation' ).onChange( guiChanged );

guiChanged();

/**
 * Animate
 */
const tick = () =>
{
    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()