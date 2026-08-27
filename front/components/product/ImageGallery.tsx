"use client";

import { Tab, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { mediaUrl } from '@/lib/http';

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

/** Imagen de la galería: `ProductImage` encaja, `alt` es opcional. */
interface GalleryImage {
  id: string;
  image: string;
  alt?: string;
}

interface Props {
  photo: GalleryImage[];
}

const ImageGallery = ({ photo }: Props) => {
  if (!photo || photo.length === 0) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center rounded-2xl bg-surface text-sm text-faint md:h-[500px] lg:h-[560px]">
        Este producto todavía no tiene imágenes
      </div>
    );
  }

  return (
    <Tab.Group as="div" className="w-full animate-fade-up">
      {/* Panel principal con transición y zoom */}
      <Tab.Panels>
        {photo&&photo.map((img) => (
          <Tab.Panel key={img.id} className="w-full">
            <Transition
              as={Fragment}
              appear={true}
              show={true}
              unmount={false}  // Evita que se desmonte el panel al cambiar
              enter="transition-opacity duration-500"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-300"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="flex h-[400px] w-full items-center justify-center overflow-hidden rounded-[1.3rem] bg-surface shadow-[0_18px_45px_rgba(28,38,22,0.08)] md:h-[500px] lg:h-[600px]">
                <Zoom>
                  <img
                    src={mediaUrl(img.image)}
                    alt={img.alt || ""}
                    className="w-full h-full object-cover"
                    style={{ objectFit: 'cover' }}
                  />
                </Zoom>
              </div>
            </Transition>
          </Tab.Panel>
        ))}
      </Tab.Panels>

      {/* Miniaturas */}
      <div className="mt-4">
        {/* Vista de escritorio: grid de miniaturas */}
        <div className="hidden md:block">
          <Tab.List className="grid grid-cols-4 gap-4">
            {photo.map((img) => (
              <Tab key={img.id} as={Fragment}>
                {({ selected }) => (
                  <button
                    className={classNames(
                      selected ? 'ring-2 ring-brand-500' : 'ring-1 ring-line',
                      'relative overflow-hidden rounded-ctl focus:outline-none'
                    )}
                  >
                    <img
                      src={mediaUrl(img.image)}
                      alt={img.alt || ""}
                      className="h-20 w-full object-cover"
                    />
                  </button>
                )}
              </Tab>
            ))}
          </Tab.List>
        </div>

        {/* Vista móvil: carrusel horizontal de miniaturas */}
        <div className="md:hidden">
          <Tab.List className="flex space-x-4 overflow-x-auto px-2">
            {photo.map((img) => (
              <Tab key={img.id} as={Fragment}>
                {({ selected }) => (
                  <button
                    className={classNames(
                      selected ? 'ring-2 ring-brand-500' : 'ring-1 ring-line',
                      'flex-shrink-0 overflow-hidden rounded-ctl focus:outline-none'
                    )}
                  >
                    <img
                      src={mediaUrl(img.image)}
                      alt={img.alt || ""}
                      className="h-20 w-20 object-cover"
                    />
                  </button>
                )}
              </Tab>
            ))}
          </Tab.List>
        </div>
      </div>
    </Tab.Group>
  );
};

export default ImageGallery;
