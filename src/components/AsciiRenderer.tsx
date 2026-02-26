import React, { useEffect, useRef, useState } from 'react';

interface AsciiRendererProps {
    imageFile: File | null;
    speed: number;
    resolution: number;
    threshold: number;
}

const ASCII_CHARS = ' .:-=+*#%@';

export const AsciiRenderer: React.FC<AsciiRendererProps> = ({
    imageFile,
    speed,
    resolution,
    threshold,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [asciiArt, setAsciiArt] = useState<string>('');
    const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
    const animationRef = useRef<number>();
    const rotationRef = useRef<number>(0);

    // Load image
    useEffect(() => {
        if (!imageFile) {
            return;
        }

        const img = new Image();
        const objectUrl = URL.createObjectURL(imageFile);
        img.src = objectUrl;
        img.onload = () => {
            setImageObj(img);
        };

        return () => {
            URL.revokeObjectURL(objectUrl);
            setImageObj(null);
        };
    }, [imageFile]);

    // Main render loop
    useEffect(() => {
        if (!imageObj || !canvasRef.current || !containerRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        // We want the output to fit nicely in the container
        // so we scale the internal canvas to a decent size for sampling.
        // The resolution prop (e.g., 20 to 100) maps roughly to how many characters wide
        const maxCharsWidth = resolution * 2; // e.g., 40 to 200 chars wide

        // Keep aspect ratio but adjust for character height being ~2x width
        const charAspectRatio = 0.5;
        const imgRatio = imageObj.width / imageObj.height;

        const renderWidth = maxCharsWidth;
        const renderHeight = Math.floor(maxCharsWidth / imgRatio * charAspectRatio);

        canvas.width = renderWidth;
        canvas.height = renderHeight;

        const renderFrame = () => {
            // Update rotation based on speed logic
            // Speed 0: paused, Speed 100: fast
            // Map 0-100 to suitable radians per frame length
            const rotationSpeedRadians = (speed / 100) * 0.1;
            rotationRef.current += rotationSpeedRadians;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw spinning image
            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(rotationRef.current);

            // Calculate max dimension to ensure image covers the canvas even when rotated
            const dim = Math.max(canvas.width, canvas.height) * 1.5;

            // We want to scale the image to fit but spin nicely
            ctx.drawImage(
                imageObj,
                -dim / 2,
                -dim / 2,
                dim,
                dim
            );
            ctx.restore();

            // Sample pixels and convert to ASCII
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            let result = '';
            for (let y = 0; y < canvas.height; y++) {
                let row = '';
                for (let x = 0; x < canvas.width; x++) {
                    const offset = (y * canvas.width + x) * 4;
                    const r = data[offset];
                    const g = data[offset + 1];
                    const b = data[offset + 2];
                    const a = data[offset + 3];

                    if (a === 0) {
                        row += ' ';
                        continue;
                    }

                    // Relative luminance
                    let brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

                    // Apply contrast/threshold mapping
                    // threshold prop (0 to 100). 50 is neutral.
                    const contrastLevel = (threshold - 50) / 25; // mapped approx -2 to 2
                    brightness = (brightness - 0.5) * Math.max(0.1, 1 + contrastLevel) + 0.5;
                    brightness = Math.max(0, Math.min(1, brightness));

                    const charIndex = Math.floor(brightness * (ASCII_CHARS.length - 1));
                    row += ASCII_CHARS[charIndex];
                }
                result += row + '\n';
            }

            setAsciiArt(result);

            if (speed > 0) {
                animationRef.current = requestAnimationFrame(renderFrame);
            }
        };

        // Initial render or start loop
        if (speed > 0) {
            animationRef.current = requestAnimationFrame(renderFrame);
        } else {
            renderFrame(); // Render once if paused
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [imageObj, speed, resolution, threshold]);


    if (!imageFile) {
        return (
            <div className="flex h-full w-full items-center justify-center border-2 border-dashed border-gray-700/50 rounded-lg text-gray-500">
                <p>No image loaded. Upload a PNG to begin.</p>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="w-full h-full overflow-hidden flex items-center justify-center bg-black/80 rounded-lg p-4"
        >
            <canvas ref={canvasRef} className="hidden" />
            <pre
                className="font-mono text-xs leading-none tracking-widest text-[#00ff41] whitespace-pre text-center"
                style={{ fontSize: `${Math.max(4, 80 / resolution)}px` }}
            >
                {asciiArt}
            </pre>
        </div>
    );
};
