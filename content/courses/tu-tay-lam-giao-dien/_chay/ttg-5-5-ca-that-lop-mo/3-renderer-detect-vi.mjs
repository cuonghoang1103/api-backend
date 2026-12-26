// Nhận biết bộ vẽ bằng phần mềm (cùng biểu thức với luatMuot.ts)
const isSoftwareRenderer = (name) =>
  name === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);

const renderers = [
  'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))',
  'llvmpipe (LLVM 15.0.7, 256 bits)',
  'Microsoft Basic Render Driver',
  null,
  'ANGLE (Apple, Apple M2, OpenGL 4.1)',
  'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)',
];

for (const r of renderers) {
  const sw = isSoftwareRenderer(r);
  const label = (r ?? '(Không có WebGL)').padEnd(59);
  console.log(`${label} : ${sw ? 'vẽ phần mềm, vào nấc 1 (nền đặc)' : 'có GPU phần cứng, giữ nấc 0'}`);
}
