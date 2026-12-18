import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {VignetteShader} from 'three/addons/shaders/VignetteShader.js'

export const scene=new T.Scene()
export const camera=new T.PerspectiveCamera(60,1,.035,240)
scene.add(camera)
export const renderer=new T.WebGLRenderer({powerPreference:'high-performance'})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.1
renderer.info.autoReset=false
const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:2})
export const composer=new EffectComposer(renderer,target)
const vignette=new ShaderPass(VignetteShader)
vignette.uniforms.offset.value=.89
vignette.uniforms.darkness.value=1.08
composer.addPass(new RenderPass(scene,camera))
composer.addPass(vignette)
composer.addPass(new OutputPass())
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/(innerWidth*innerHeight)))
  renderer.setPixelRatio(ratio)
  renderer.setSize(innerWidth,innerHeight)
  composer.setPixelRatio(ratio)
  composer.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',resize)
resize()
