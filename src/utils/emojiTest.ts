// Minimal iOS emoji test — add this to main.tsx temporarily
// This tests if emojis can render via different methods on iOS

export function testEmojiRendering() {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:60px;left:10px;right:10px;z-index:99999;background:#1a1a2e;color:white;padding:20px;border-radius:12px;font-size:16px;border:2px solid #6C63FF;';
  
  // Test 1: Direct textContent
  const t1 = document.createElement('p');
  t1.textContent = 'Test 1 (textContent): 🌍 🇹🇷 💰 🔥 🎮';
  container.appendChild(t1);
  
  // Test 2: innerHTML
  const t2 = document.createElement('p');
  t2.innerHTML = 'Test 2 (innerHTML): 🌍 🇹🇷 💰 🔥 🎮';
  container.appendChild(t2);
  
  // Test 3: innerHTML with HTML entities
  const t3 = document.createElement('p');
  t3.innerHTML = 'Test 3 (HTML entities): &#x1F30D; &#x1F1F9;&#x1F1F7; &#x1F4B0; &#x1F525; &#x1F3AE;';
  container.appendChild(t3);
  
  // Test 4: String.fromCodePoint
  const t4 = document.createElement('p');
  t4.textContent = `Test 4 (fromCodePoint): ${String.fromCodePoint(0x1F30D)} ${String.fromCodePoint(0x1F4B0)} ${String.fromCodePoint(0x1F525)}`;
  container.appendChild(t4);
  
  // Test 5: Canvas rendering
  const t5 = document.createElement('p');
  t5.textContent = 'Test 5 (canvas): ';
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  canvas.style.cssText = 'vertical-align:middle;';
  const ctx = canvas.getContext('2d')!;
  ctx.font = '24px "Apple Color Emoji"';
  ctx.fillText('🌍 💰 🔥', 0, 24);
  t5.appendChild(canvas);
  container.appendChild(t5);
  
  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'KAPAT';
  closeBtn.style.cssText = 'margin-top:10px;padding:8px 16px;background:#6C63FF;color:white;border:none;border-radius:8px;';
  closeBtn.onclick = () => container.remove();
  container.appendChild(closeBtn);
  
  document.body.appendChild(container);
}
