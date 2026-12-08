import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(140deg, #12211A 0%, #070C0A 100%)",
          borderRadius: 40,
        }}
      >
        <svg
          width="132"
          height="132"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M16 5L26 10.6L16 16L6 10.6L16 5Z" fill="#34D399" />
          <path
            d="M6 10.6L16 16V27L6 21.4V10.6Z"
            fill="#10B981"
            fillOpacity="0.32"
          />
          <path
            d="M16 16L26 10.6V21.4L16 27V16Z"
            fill="#059669"
            fillOpacity="0.6"
          />
          <path
            d="M16 5L26 10.6V21.4L16 27L6 21.4V10.6L16 5Z"
            stroke="#34D399"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M6 10.6L16 16L26 10.6M16 16V27"
            stroke="#6EE7B7"
            strokeOpacity="0.9"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M21 13.3L11 18.7"
            stroke="#ECFDF5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
