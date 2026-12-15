import * as T from 'three'

// Solar time 15:00. Rotate the survey so the patio faces southwest.
export function solarDirection(day) {
  const rad = Math.PI / 180, latitude = 42.4 * rad, hour = 45 * rad
  const dec = 23.44 * rad * Math.sin((day - 81) * 2 * Math.PI / 365)
  const noon = Math.cos(dec) * Math.cos(hour)
  return new T.Vector3(Math.cos(dec) * Math.sin(hour),
    noon * Math.cos(latitude) + Math.sin(dec) * Math.sin(latitude),
    noon * Math.sin(latitude) - Math.sin(dec) * Math.cos(latitude))
    .applyAxisAngle(new T.Vector3(0, 1, 0), -44 * rad)
}

function skyDome(direction, summer) {
  const sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { sun: { value: direction }, summer: { value: summer } },
    vertexShader: `varying vec3 ray;
      void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*ray,1.)).xyww;}`,
    fragmentShader: `varying vec3 ray;
      uniform vec3 sun;
      uniform float summer;
      float hash(vec2 p){vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float noise2d(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(ray);
        vec2 p=d.xz*2./max(.08,d.y+.08);
        float n=0.,w=.52;
        for(int i=0;i<5;i++){n+=noise2d(p)*w; p=mat2(1.7,1.2,-1.2,1.7)*p;w*=.5;}
        float cloud=smoothstep(.46+.09*summer,.78,n)*smoothstep(.01,.18,d.y);
        vec3 blue=mix(vec3(.58,.76,1.),vec3(.065,.26,.63),pow(max(0.,d.y),.44));
        float mu=max(0.,dot(d,sun));
        vec3 c=mix(blue,vec3(1.55,1.54,1.5),cloud)+vec3(1.,.83,.56)*(.24*pow(mu,18.)+6.*pow(mu,420.));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }))
  sky.frustumCulled = false
  sky.renderOrder = 100
  return sky
}

// Thin foliage only: scatter the shadowed key forward along the view ray.
function transmit(material) {
  const key = material.customProgramCacheKey()
  if (key.startsWith('transmission:')) return
  const compile = material.onBeforeCompile
  material.customProgramCacheKey = () => 'transmission:' + key
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>',
      T.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
        `directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
        reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * .53 *
          pow(max(0.,dot(-geometryViewDir,directLight.direction)),2.) * (.4+.6*abs(dot(normal,directLight.direction)));`))
  }
}

// One linear colour + depth render. Paired taps reject planar depth slopes;
// reject distant occluders too, especially across the silhouettes of blades.
function lens() {
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4,
    depthTexture: new T.DepthTexture(1, 1) })
  const size = new T.Vector2(), camera = new T.OrthographicCamera()
  const uniforms = { image: { value: target.texture }, depthMap: { value: target.depthTexture },
    size: { value: size }, clip: { value: new T.Vector2() }, focus: { value: 0 }, debugAO: { value: false } }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 st;
      uniform sampler2D image,depthMap;
      uniform vec2 size,clip;
      uniform float focus;
      uniform bool debugAO;
      float distanceAt(vec2 p){return clip.x*clip.y/mix(clip.y,clip.x,texture2D(depthMap,p).r);}
      void main(){
        float z=distanceAt(st), occ=0.;
        vec2 v=vec2(.83,.56);
        mat2 turn=mat2(-.737,.676,-.676,-.737);
        for(int i=0;i<10;i++){
          vec2 delta=v*(1.+float(i)*min(2.5,16./z))/size;
          float a=z-distanceAt(st+delta),b=z-distanceAt(st-delta);
          occ+=smoothstep(.007,.065,a+b)*(1.-smoothstep(.1,.46,max(abs(a),abs(b))));
          v=turn*v;
        }
        float ao=1.-.051*occ;
        vec3 c=texture2D(image,st).rgb;
        if(focus>0.){
          float radius=min(12.,18.*abs(1./z-1./focus));
          float weight=1.;
          for(int i=1;i<=32;i++){
            vec2 p=st+v*sqrt(float(i)/32.)*radius/size;
            float w=smoothstep(-.3,0.,distanceAt(p)-min(focus,z));
            c+=texture2D(image,p).rgb*w;weight+=w;v=turn*v;
          }
          c/=weight;
        }
        c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.86)*vec3(1.035,1.,.96)*ao;
        gl_FragColor=vec4(debugAO?vec3(ao):c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  quad.frustumCulled = false
  return {
    draw(renderer, scene, view, { focus = 0, debugAO = false } = {}) {
      const previous = renderer.getRenderTarget(), tone = renderer.toneMapping, exposure = renderer.toneMappingExposure
      renderer.getDrawingBufferSize(size)
      target.setSize(size.x, size.y)
      uniforms.clip.value.set(view.near, view.far)
      uniforms.focus.value = focus
      uniforms.debugAO.value = debugAO
      try {
        renderer.setRenderTarget(target)
        renderer.render(scene, view)
        renderer.setRenderTarget(previous)
        renderer.toneMapping = T.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.04
        renderer.render(quad, camera)
      } finally {
        renderer.setRenderTarget(previous)
        renderer.toneMapping = tone
        renderer.toneMappingExposure = exposure
      }
    },
    dispose() { target.dispose(); quad.geometry.dispose(); quad.material.dispose() },
  }
}

export function afternoon(scene, sun, hemi, forest) {
  const day = forest.plan.config.phenology.day, direction = solarDirection(day)
  const summer = .5 + .5 * Math.cos((day - 172) * 2 * Math.PI / 365)
  const autumn = Math.exp(-(((day - 293) / 32) ** 2))
  sun.position.copy(direction).multiplyScalar(36)
  sun.color.set(0xe1edff).lerp(new T.Color(0xffecd0), Math.min(1, summer * 2)).lerp(new T.Color(0xffbf78), autumn)
  sun.intensity = 4.9 + summer
  hemi.intensity = 1.53
  hemi.color.set(0xd3e5ff)
  hemi.groundColor.set(0xc7ac8d)
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow, { bias: -.000075, normalBias: .006, radius: 2.4 })
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 55 })
  sun.shadow.camera.updateProjectionMatrix()
  const sky = skyDome(direction, summer), pass = lens()
  scene.add(sky)
  scene.fog = new T.FogExp2(0xd5dfeb, .02)
  for (const batch of forest.batches) {
    if (/grass|bluestem|dropseed|sedge/i.test(forest.plan.models[batch.model].species))
      for (const draw of batch.draws) transmit(draw.material)
  }
  scene.renderGarden = (renderer, camera, options) => {
    scene.fog.density = (.024 - .006 * summer) * Math.min(1, 4 / Math.max(1, camera.position.y))
    pass.draw(renderer, scene, camera, options)
  }
  return () => { sky.geometry.dispose(); sky.material.dispose(); pass.dispose() }
}
