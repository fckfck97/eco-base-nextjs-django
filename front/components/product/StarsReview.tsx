"use client";

import React, { Fragment } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar as faStarEmpty } from '@fortawesome/free-regular-svg-icons';
import { faStar } from '@fortawesome/free-solid-svg-icons';

interface Props {
  /** Puntuación seleccionada, de 0 a 5. */
  rating: number;
  onClick?: (star: number) => void;
  /** Cuando es `true` las estrellas responden al clic. */
  interactive?: boolean;
}

const StarsReview = ({ rating, onClick, interactive = false }: Props) => {
  return (
    <div>
      {[1, 2, 3, 4, 5].map((star) => (
        <FontAwesomeIcon
          key={star}
          className='rating_stars h-6 w-6 cursor-pointer'
          icon={rating >= star ? faStar : faStarEmpty}
          onClick={interactive ? () => onClick?.(star) : undefined}
        />
      ))}
    </div>
  );
};

export default StarsReview;
