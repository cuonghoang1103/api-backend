/**
 * Thu mic cho BÁM GIỌNG: getUserMedia ⇒ AudioContext 16 kHz (Chromium tự đổi tần số) ⇒ mẩu f32 mono ~256 ms ⇒ hàm
 * `gui`. Không ghi tệp, không gửi đi đâu ngoài main (Whisper trên máy). Trả hàm dừng.
 */
export interface PhienMic { dung: () => void; batDauLuc: number; mucAm: () => number }

export async function batMic(gui: (am: Float32Array) => void): Promise<PhienMic> {
  const luong = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true },
    video: false,
  });
  const ac = new AudioContext({ sampleRate: 16000 });
  const nguon = ac.createMediaStreamSource(luong);
  // ScriptProcessor đủ cho 16 kHz mono (AudioWorklet cần nạp mô-đun riêng — CSP của app chặn blob:).
  const xl = ac.createScriptProcessor(4096, 1, 1);
  let muc = 0;
  xl.onaudioprocess = (e) => {
    const vao = e.inputBuffer.getChannelData(0);
    let t = 0;
    for (let i = 0; i < vao.length; i += 1) t += vao[i] * vao[i];
    muc = Math.sqrt(t / vao.length);
    gui(new Float32Array(vao));
  };
  const cam = ac.createGain();
  cam.gain.value = 0;
  nguon.connect(xl);
  xl.connect(cam);
  cam.connect(ac.destination);
  const batDauLuc = performance.now();
  return {
    batDauLuc,
    mucAm: () => muc,
    dung: () => {
      xl.onaudioprocess = null;
      try { nguon.disconnect(); xl.disconnect(); cam.disconnect(); } catch { /* đã ngắt */ }
      for (const r of luong.getTracks()) r.stop();
      void ac.close();
    },
  };
}
