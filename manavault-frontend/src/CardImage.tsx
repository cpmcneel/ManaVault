import { useEffect, useState } from 'react';
import placeholder from './assets/card-placeholder.svg';

interface Props {
  imageUrl?: string | null;
  name: string;
}

export default function CardImage({ imageUrl, name }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [imageUrl]);

  return (
    <img className="card-image" src={imageUrl && !failed ? imageUrl : placeholder}
      alt={imageUrl && !failed ? name : `No image available for ${name}`}
      width={160} height={224} onError={() => setFailed(true)} />
  );
}
