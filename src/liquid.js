// The bottle's liquid is recoloured on the GPU: a soft mask (tools/mask.py) picks its pixels and a
// three-stop ramp keeps their light and shade. Everything outside the mask is drawn as filmed.
const VERT = "attribute vec2 p;varying vec2 uv;void main(){uv=p*vec2(.5,-.5)+.5;gl_Position=vec4(p,0,1);}";
const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D frame, atlas;
uniform vec4 box;        // frame uv to mask cell: scale, offset
uniform vec2 cell;
uniform vec3 deep, mid, lit;
uniform float k;
void main() {
  vec4 c = texture2D(frame, uv);
  vec2 l = uv * box.xy + box.zw;
  if (k > 0. && l == clamp(l, 0., 1.)) {
    float y = dot(c.rgb, vec3(.299, .587, .114));
    // straight ramps, so none of the filmed ripples flatten out
    vec3 n = y < .4 ? mix(deep, mid, clamp((y - .1) / .3, 0., 1.)) : mix(mid, lit, clamp((y - .4) / .3, 0., 1.));
    n = mix(n, vec3(1.), smoothstep(.7, 1., y));
    n = mix(n, n * c.rgb * 1.7, .18);             // the warm light it was filmed in
    n = mix(n, c.rgb, smoothstep(.5, .85, c.b));  // white sparkles stay white
    c.rgb = mix(c.rgb, n, k * texture2D(atlas, (cell + l) / vec2(8., 12.)).r);
  }
  gl_FragColor = c;
}`;

// Returns paint(image, frame 0..95, tint). Without WebGL or the mask the bottle is drawn untinted.
export async function painter(canvas, small) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  const mask = new Image();
  mask.src = "/turn/mask.webp";
  if (!gl) {
    const ctx = canvas.getContext("2d");
    return (img) => ctx.drawImage(img, 0, 0);
  }
  const masked = await mask.decode().then(() => true, () => false);
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (name) => gl.getUniformLocation(prog, name);
  const texture = (unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  const upload = (img) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  texture(1);
  if (masked) upload(mask);
  texture(0);
  gl.uniform1i(u("atlas"), 1);
  // mask cells cover x 260..840, y 880..1390 of a 1080x1920 frame; phone frames are its rows 300..1650
  const [h, top] = small ? [1350, 300] : [1920, 0];
  gl.uniform4f(u("box"), 1080 / 580, h / 510, -260 / 580, (top - 880) / 510);
  const at = { cell: u("cell"), deep: u("deep"), mid: u("mid"), lit: u("lit"), k: u("k") };
  let current;
  return (img, frame, tint) => {
    if (img !== current) upload((current = img));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.cell, frame % 8, Math.floor(frame / 8));
    gl.uniform3fv(at.deep, tint.slice(0, 3));
    gl.uniform3fv(at.mid, tint.slice(3, 6));
    gl.uniform3fv(at.lit, tint.slice(6, 9));
    gl.uniform1f(at.k, masked ? tint[9] : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
