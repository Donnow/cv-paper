import { useLayoutEffect, useRef, useState } from 'preact/hooks';

async function readPortrait(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 340;
    const { width, height } = canvas;
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = image.naturalWidth * ratio;
    const imageHeight = image.naturalHeight * ratio;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
    context.drawImage(
      image,
      (width - imageWidth) / 2,
      (height - imageHeight) / 2,
      imageWidth,
      imageHeight,
    );
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ThemeOptions({ draft, theme, accent, onDraftChange }) {
  const photoFile = useRef(null);
  const upload = useRef(0);
  const [photoError, setPhotoError] = useState('');

  useLayoutEffect(() => {
    setPhotoError('');
  }, [theme.id]);

  async function uploadPhoto(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    input.value = '';
    if (!file) return;

    const request = ++upload.current;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) {
      setPhotoError('请选择 8 MB 以内的 JPG、PNG 或 WebP');
      return;
    }

    try {
      const photo = await readPortrait(file);
      if (request === upload.current) {
        onDraftChange({ photo });
        setPhotoError('');
      }
    } catch {
      if (request === upload.current) setPhotoError('无法读取这张图片，原照片未更换');
    }
  }

  function removePhoto() {
    upload.current++;
    onDraftChange({ photo: '' });
    setPhotoError('');
  }

  function changeAccent(event) {
    const color = event.currentTarget.value;
    onDraftChange(({ palette }) => ({ palette: { ...palette, [theme.id]: color } }));
  }

  function resetAccent() {
    onDraftChange((draft) => {
      const palette = { ...draft.palette };
      delete palette[theme.id];
      return { palette };
    });
  }

  return (
    <div id="themeOptions" class="theme-options">
      <label>
        强调色
        <input type="color" id="accent" aria-label="强调色" value={accent} onInput={changeAccent} />
      </label>
      <button id="resetAccent" type="button" onClick={resetAccent}>
        恢复默认色
      </button>
      <span id="photoActions" hidden={!theme.photo}>
        <button id="uploadPhoto" type="button" onClick={() => photoFile.current.click()}>
          选择本地证件照
        </button>
        <button id="removePhoto" type="button" hidden={!draft.photo} onClick={removePhoto}>
          移除
        </button>
        <input
          ref={photoFile}
          id="photoFile"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={uploadPhoto}
          hidden
        />
      </span>
      <small id="photoStatus" role="status">
        {theme.photo ? photoError || '照片仅存在当前浏览器，不会上传' : ''}
      </small>
    </div>
  );
}
