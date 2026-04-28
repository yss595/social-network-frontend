// src/utils/iframeGenerator.js
export const generateIframeCode = (apiKey, options = {}) => {
  const {
    mode = 'feed',
    externalId = '',
    postId = '',
    width = '100%',
    height = '600px',
    theme = 'light'
  } = options;

  // 使用当前页面的 origin 作为基础，方便本地测试和部署
  const baseUrl = window.location.origin;
  
  let iframeUrl = `${baseUrl}/?apiKey=${apiKey}&mode=${mode}`;
  if (externalId) iframeUrl += `&externalId=${encodeURIComponent(externalId)}`;
  if (postId) iframeUrl += `&postId=${postId}`;
  if (theme === 'dark') iframeUrl += `&theme=dark`;

  return `<iframe 
  src="${iframeUrl}"
  width="${width}"
  height="${height}"
  frameborder="0"
  style="border: none; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);"
  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
  allowfullscreen
></iframe>`;
};