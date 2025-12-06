import React from "react";

const HeroShapes = () => {
  return (
    <div className="hero-shapes">
      {/* Star shape - Top left */}
      <div className="hero-shape hero-shape--star">
        <svg viewBox="0 0 200 200" className="hero-shape__svg">
          <defs>
            <clipPath id="starClip">
              <path d="M100,10 L130,70 L195,80 L145,130 L160,195 L100,160 L40,195 L55,130 L5,80 L70,70 Z" />
            </clipPath>
          </defs>
          <image
            href="https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400"
            x="0"
            y="0"
            width="200"
            height="200"
            clipPath="url(#starClip)"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
      </div>

      {/* Blob shape - Center */}
      <div className="hero-shape hero-shape--blob-center">
        <svg viewBox="0 0 200 200" className="hero-shape__svg">
          <defs>
            <clipPath id="blobCenter">
              <path d="M100,10 C140,10 180,40 180,90 C180,140 150,180 100,180 C50,180 20,140 20,90 C20,40 60,10 100,10 Z" />
            </clipPath>
          </defs>
          <image
            href="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400"
            x="0"
            y="0"
            width="200"
            height="200"
            clipPath="url(#blobCenter)"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
      </div>

      {/* Rounded blob - Bottom left */}
      <div className="hero-shape hero-shape--blob-left">
        <svg viewBox="0 0 200 200" className="hero-shape__svg">
          <defs>
            <clipPath id="blobLeft">
              <path d="M100,20 C130,20 160,40 170,70 C180,100 170,130 150,150 C130,170 100,180 70,170 C40,160 20,140 20,100 C20,60 60,20 100,20 Z" />
            </clipPath>
          </defs>
          <image
            href="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400"
            x="0"
            y="0"
            width="200"
            height="200"
            clipPath="url(#blobLeft)"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
      </div>

      {/* Circle blob - Bottom right */}
      <div className="hero-shape hero-shape--blob-right">
        <svg viewBox="0 0 200 200" className="hero-shape__svg">
          <defs>
            <clipPath id="blobRight">
              <circle cx="100" cy="100" r="90" />
            </clipPath>
          </defs>
          <image
            href="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400"
            x="0"
            y="0"
            width="200"
            height="200"
            clipPath="url(#blobRight)"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
      </div>

      {/* Decorative lines */}
      <svg className="hero-shapes__lines" viewBox="0 0 600 600">
        <path
          d="M 150 100 Q 250 150 350 100"
          stroke="black"
          strokeWidth="2"
          fill="none"
          className="hero-line"
        />
        <path
          d="M 200 350 Q 300 300 400 350"
          stroke="black"
          strokeWidth="2"
          fill="none"
          className="hero-line"
        />
        <path
          d="M 100 250 L 500 350"
          stroke="black"
          strokeWidth="2"
          fill="none"
          className="hero-line"
        />
      </svg>

      {/* Decorative shapes */}
      <div className="hero-decoration hero-decoration--circle-top"></div>
      <div className="hero-decoration hero-decoration--star-small"></div>
      <div className="hero-decoration hero-decoration--plus"></div>
      <div className="hero-decoration hero-decoration--sparkle"></div>
    </div>
  );
};

export default HeroShapes;
