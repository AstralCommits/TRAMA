import * as React from "react";

const FALLBACK_IMAGE_URL = "/img/imagem-indisponivel.png";

/**
 * <img> com uma imagem padrão quando a foto não existe ou não carrega.
 */
const Image = React.forwardRef(({ src, onError, ...props }, ref) => {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);

  return (
    <img
      ref={ref}
      src={!src || failed ? FALLBACK_IMAGE_URL : src}
      onError={(event) => {
        if (!failed) setFailed(true);
        onError?.(event);
      }}
      {...props}
    />
  );
});
Image.displayName = "Image";

export { Image };
