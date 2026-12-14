import { describe, expect, it } from 'vitest';
import { bocShader, docThamSo } from './glChuyen';
import { giaiChuyen } from '../../shared/hieuUng';

describe('chuyển cảnh GL', () => {
  it('đọc tham số mặc định đủ các kiểu chú thích', () => {
    const src = [
      'uniform int pleats; // = 4',
      'uniform vec2 direction; // = vec2(-1.0, 0.0)',
      'uniform vec3 color /* = vec3(0.9, 0.4, 0.2) */;',
      'uniform float ampy; //=1.0',
      'uniform bool origin; // = false',
      'uniform float khongMacDinh;',
    ].join('\n');
    expect(docThamSo(src)).toEqual([
      { kieu: 'int', ten: 'pleats', gt: [4] },
      { kieu: 'vec2', ten: 'direction', gt: [-1, 0] },
      { kieu: 'vec3', ten: 'color', gt: [0.9, 0.4, 0.2] },
      { kieu: 'float', ten: 'ampy', gt: [1] },
      { kieu: 'bool', ten: 'origin', gt: [0] },
    ]);
  });
  it('bọc shader theo chuẩn gl-transitions', () => {
    const s = bocShader('vec4 transition(vec2 uv) { return mix(getFromColor(uv), getToColor(uv), progress); }');
    expect(s).toContain('uniform sampler2D from, to;');
    expect(s).toContain('gl_FragColor = transition(_uv);');
  });
  it('kiểu gl:<Tên> ⇒ xfade fade giữ thời gian + tên shader; tên lạ bị từ chối', () => {
    expect(giaiChuyen('gl:Accordion')).toEqual({ xfade: 'fade', gl: 'Accordion' });
    expect(giaiChuyen('gl:../../etc')).toBeNull();
  });
});
