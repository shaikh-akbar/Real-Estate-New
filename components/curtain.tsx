"use client";

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Two velvet panels. "open" goes 0 (closed) to 1 (fully off screen).
const FRAG = `
precision highp float;
uniform vec2 res; uniform float open; uniform float time;
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float y = uv.y;
  float side = uv.x < .5 ? 0. : 1.;
  float x = mix(uv.x, 1. - uv.x, side) * 2.;
  float moving = sin(clamp(open, 0., 1.) * 3.14159);
  // The hem trails behind the rail while the cloth is pulled.
  float drag = (1. - y) * (1. - y) * moving * .22;
  float sway = sin(time * .9 + y * 3. + side * 2.) * .006 * (1. - y);
  float edge = (1. - open) * 1.02 + drag * (1. - open) + sway * step(.001, open);
  if (x > edge || edge <= .001) { gl_FragColor = vec4(0.); return; }
  float u = x / edge;
  float w = u * 46. + sin(u * 9. + side * 4.) * 1.6 + sin(y * 4. + u * 14.) * .22 * (1. - y);
  float fold = .5 + .5 * sin(w);
  float fine = .5 + .5 * sin(w * 2.3 + 1.2);
  float light = pow(fold, 1.5) * .8 + fine * .14;
  vec3 deep = vec3(.085, .03, .085);
  vec3 cloth = vec3(.43, .10, .22);
  vec3 col = mix(deep, cloth, light);
  // Lamplight spills from the gap onto the leading folds.
  col += vec3(.75, .42, .2) * pow(u, 7.) * fold * .55 * smoothstep(0., .3, open);
  col *= .5 + .5 * smoothstep(-.1, .8, y);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.23))) * 43758.5);
  col += (n - .5) * .022;
  float a = smoothstep(0., 2.5 / res.x, edge - x);
  gl_FragColor = vec4(col * a, a);
}`;

const OPENING_MS = 2800;
const HELD = 0.86; // stays drawn back at the edges, framing the first view

/** `getScroll` returns tour progress; the curtain clears as the walk begins. */
export function Curtain({ getScroll }: { getScroll: () => number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!gl || reduced) {
      canvas.style.display = "none";
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "res");
    const uOpen = gl.getUniformLocation(prog, "open");
    const uTime = gl.getUniformLocation(prog, "time");

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    addEventListener("resize", resize);

    let raf = 0;
    const start = performance.now() + 500;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const scroll = getScroll();
      const gone = scroll > 0.4;
      canvas.style.visibility = gone ? "hidden" : "visible";
      if (gone) return;
      const t = Math.min(1, Math.max(0, (now - start) / OPENING_MS));
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const open = eased * (HELD + (1 - HELD) * Math.min(1, scroll / 0.3));
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uOpen, open);
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.background = "none";
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
    };
  }, [getScroll]);

  return <canvas ref={ref} className="curtain" aria-hidden="true" />;
}
