/** Helpers for the small shader-drawn characters (Blot, the cookie). */

/** One oversized triangle covers the canvas. */
const FULLSCREEN = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Starts compiling; check `isReady` before using it, so slow drivers never block the page. */
export function createProgram(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, FULLSCREEN], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader); // freed along with the program
  }
  gl.linkProgram(program);
  return program;
}

/** null while the driver is still compiling, then whether it worked. */
export function isReady(gl: WebGL2RenderingContext, program: WebGLProgram): boolean | null {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return null;
  return Boolean(gl.getProgramParameter(program, gl.LINK_STATUS));
}

/** Browsers allow only a handful of live contexts, so hand one back once its canvas is really gone. */
export function releaseContext(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement) {
  window.setTimeout(() => !canvas.isConnected && gl.getExtension("WEBGL_lose_context")?.loseContext(), 0);
}
