import React, { useEffect, useRef } from 'react';

// Procedural glass-band shader adapted from the Raycast hero background to elic's monochrome obsidian palette.
const fragment = `precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
uniform float intro;

float hash(vec2 p){
  return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
}

void main(){
  vec2 p=(gl_FragCoord.xy/resolution-.5)*vec2(resolution.x/resolution.y,1.)*967.;
  p.y=-p.y;
  float c=cos(.73),s=sin(.73);
  float u=c*p.x-s*p.y;
  float v=s*p.x+c*p.y;
  float stripe=floor(u/93.+.5);
  float f=fract(u/93.+.5);
  float offset=pointer.x*30.+pointer.y*30.;
  float wave=sin(time*.35+stripe*.4)*28.;
  float start=-310.+max(0.,-stripe-0.2)*112.;
  float end=330.+min(0.,stripe)*70.-max(0.,stripe-.2)*113.;
  start+=max(0.,stripe)*95.+offset+stripe*pointer.x*15.+wave;
  end+=-offset+stripe*pointer.y*15.+wave;
  float n=hash(gl_FragCoord.xy+floor(time*12.)*.007);
  float grain=(n-.5)*64.;
  float curve=pow(abs((f-.52)*2.),3.);
  float bend=curve*43.;
  float top=smoothstep(start-40.,start+40.,v+grain-bend);
  float bottom=1.-smoothstep(end-40.,end+40.,v+grain+bend);
  float edge=smoothstep(0.,.014,f)*(1.-smoothstep(.986,1.,f));
  float visible=top*bottom*edge;
  float light=1.0+.10*sin(time*.3+stripe*.6)+.06*(f-.5);
  vec3 bg=vec3(7.,8.,10.)/255.;
  vec3 beam=vec3(.24,.25,.28)*light;
  vec3 color=mix(bg,beam,visible*intro);
  float rim=exp(-pow((f-.02)*110.,2.))*.14;
  float envelope=exp(-pow(v/650.,4.))*exp(-pow(u/560.,4.));
  color+=vec3(.55,.56,.60)*rim*envelope;
  color+=vec3(.028,.029,.033)*pow(1.-f,4.)*envelope*(1.-visible);
  float falloff=1.-smoothstep(410.,620.,length(p*vec2(.85,1.)));
  color=mix(bg,color,falloff);
  color*=.985+n*.03;
  gl_FragColor=vec4(color,1.);
}`;

export default function Background() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false });
    if (!gl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}');
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'resolution');
    const uTime = gl.getUniformLocation(program, 'time');
    const uPointer = gl.getUniformLocation(program, 'pointer');
    const uIntro = gl.getUniformLocation(program, 'intro');

    let frame = 0;
    const start = performance.now();
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;

    const move = (e: MouseEvent) => {
      if (prefersReduced) return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener('mousemove', move, { passive: true });

    const drawFrame = (now: number) => {
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 800;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rw = Math.round(w * dpr);
      const rh = Math.round(h * dpr);
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      x += (tx - x) * 0.045;
      y += (ty - y) * 0.045;
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, prefersReduced ? 0 : (now - start) / 1000);
      gl.uniform2f(uPointer, x, y);
      gl.uniform1f(uIntro, prefersReduced ? 1 : 1 - Math.exp(-(now - start) / 500));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    if (prefersReduced) {
      drawFrame(start);
    } else {
      const render = (now: number) => {
        drawFrame(now);
        frame = requestAnimationFrame(render);
      };
      frame = requestAnimationFrame(render);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', move);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className="ray-hero-bg" aria-hidden="true">
      <canvas ref={ref} />
      <div className="ray-hero-fade" />
    </div>
  );
}
