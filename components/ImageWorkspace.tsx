import React, { useState, useRef, useEffect } from 'react';
import type { ImageFile } from '../types';
import { fileToBase64, addWatermark } from '../utils/imageUtils';
import { generateImage } from '../services/geminiService';
import Spinner from './Spinner';

interface ImageWorkspaceProps {
    credits: number;
    spendCredits: (amount: number) => boolean;
    onOutOfCredits: () => void;
    editCost: number;
}

const humorousQuotes = [
    "I'm not lazy, I'm on energy-saving mode. Just like this AI.",
    "My AI is like a toddler. It throws tantrums when it can't generate an image.",
    "Artificial intelligence is no match for natural stupidity... but we're getting close!",
    "I asked the AI to make me a sandwich. It told me to sudo make me a sandwich. I'm still hungry.",
    "Roses are red, violets are blue, my AI generated a cat with two heads for you.",
    "The real question is not whether machines think but whether men do.",
    "I let my AI name my WiFi. It's now called 'Searching for signal...'",
    "Why did the AI break up with the algorithm? It said it was too controlling."
];

interface UploadBoxProps {
    image: ImageFile | null;
    onClick: () => void;
    onClear?: () => void;
    title: string;
    isOptional?: boolean;
}

const UploadBox: React.FC<UploadBoxProps> = ({ image, onClick, onClear, title, isOptional = false }) => (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-orange-400 self-start">{title}</h2>
        <div
            className="w-full h-64 sm:h-80 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-gray-500 cursor-pointer hover:border-orange-500 hover:text-orange-500 transition bg-black bg-opacity-20 relative"
            onClick={onClick}
        >
            {image ? (
                <>
                    <img src={image.preview} alt="Uploaded content" className="max-h-full max-w-full object-contain rounded-md" />
                     {onClear && (
                        <button onClick={(e) => { e.stopPropagation(); onClear(); }} className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 leading-none text-lg hover:bg-opacity-75 z-10">
                            &#x2715;
                        </button>
                    )}
                </>
            ) : (
                <span className="text-center p-4">Click to upload {isOptional && "(Optional)"}</span>
            )}
        </div>
    </div>
);


const ImageWorkspace: React.FC<ImageWorkspaceProps> = ({ credits, spendCredits, onOutOfCredits, editCost }) => {
    const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
    const [secondaryImage, setSecondaryImage] = useState<ImageFile | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [watermarkedImage, setWatermarkedImage] = useState<string | null>(null);
    const [isWatermarkRemoved, setIsWatermarkRemoved] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [celebrityName, setCelebrityName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [quote, setQuote] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const secondaryFileInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        setQuote(humorousQuotes[Math.floor(Math.random() * humorousQuotes.length)]);
    }, []);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, isSecondary: boolean = false) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Please upload a valid image file.');
                return;
            }
            try {
                setError(null);
                const preview = URL.createObjectURL(file);
                const base64 = await fileToBase64(file);
                const imageFile = { file, preview, base64 };
                if (isSecondary) {
                    setSecondaryImage(imageFile);
                } else {
                    setGeneratedImage(null);
                    setWatermarkedImage(null);
                    setOriginalImage(imageFile);
                }
            } catch (e) {
                setError('Failed to process image file.');
                console.error(e);
            }
        }
    };

    const handleGenerateClick = async () => {
        if (!originalImage || !prompt.trim()) {
            setError('Please upload an image and enter a prompt.');
            return;
        }
        if (credits < editCost) {
            onOutOfCredits();
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setWatermarkedImage(null);
        setIsWatermarkRemoved(false);

        if (!spendCredits(editCost)) {
            onOutOfCredits();
            setIsLoading(false);
            return;
        }

        try {
            const newImage = await generateImage(
                { base64: originalImage.base64, mimeType: originalImage.file.type },
                prompt,
                secondaryImage ? { base64: secondaryImage.base64, mimeType: secondaryImage.file.type } : undefined,
                celebrityName.trim() && !secondaryImage ? celebrityName.trim() : undefined
            );
            setGeneratedImage(newImage);
            const watermarked = await addWatermark(newImage);
            setWatermarkedImage(watermarked);
        } catch (e: any) {
            setError(e.message || 'An unexpected error occurred.');
            setGeneratedImage(null);
            setWatermarkedImage(null);
        } finally {
            setIsLoading(false);
        }
    };
    
    const triggerFileInput = (isSecondary: boolean = false) => {
        if(isSecondary) {
            secondaryFileInputRef.current?.click();
        } else {
            fileInputRef.current?.click();
        }
    };

    const handleDownload = () => {
        const imageToDownload = isWatermarkRemoved ? generatedImage : watermarkedImage;
        const filename = `stupify-edit-${Date.now()}.png`;
        if (!imageToDownload) return;
    
        const link = document.createElement('a');
        link.href = imageToDownload;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleRemoveWatermark = () => {
        if (window.confirm("This will cost ₹1. Do you want to proceed to remove the watermark?")) {
            alert("Payment successful! You can now download the image without the watermark.");
            setIsWatermarkRemoved(true);
        }
    };
    
    const clearImage = (isSecondary: boolean) => {
      if (isSecondary) {
        setSecondaryImage(null);
        if (secondaryFileInputRef.current) {
          secondaryFileInputRef.current.value = "";
        }
      } else {
        setOriginalImage(null);
        setGeneratedImage(null);
        setWatermarkedImage(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };

    const getPromptPlaceholder = () => {
        if (secondaryImage) {
            return "e.g., 'place the person from image 1 into the background of image 2' or 'make the two people hug'";
        }
        if (celebrityName.trim()) {
            return `e.g., 'add ${celebrityName} standing next to me', 'make them photobomb in the background smiling'`;
        }
        return "e.g., 'add sunglasses to the cat', 'remove the car', 'make the person wave'";
    };

    return (
        <div className="container mx-auto p-4 sm:p-8">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8 border border-gray-700 flex flex-col gap-8">
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <UploadBox 
                        image={originalImage} 
                        onClick={() => triggerFileInput()}
                        onClear={() => clearImage(false)}
                        title="1. Primary Image" 
                    />
                    <UploadBox 
                        image={secondaryImage} 
                        onClick={() => triggerFileInput(true)} 
                        onClear={() => clearImage(true)}
                        title="2. Secondary Image (for Merge)" 
                        isOptional 
                    />
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileChange(e)}
                        accept="image/*"
                        className="hidden"
                    />
                    <input
                        type="file"
                        ref={secondaryFileInputRef}
                        onChange={(e) => handleFileChange(e, true)}
                        accept="image/*"
                        className="hidden"
                    />
                </div>

                <div className="border-y-2 border-dashed border-orange-500/30 py-6 flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-4">
                        <h2 className="text-xl sm:text-2xl font-semibold text-orange-400 self-start">✨ New: Add a Celebrity</h2>
                        <p className="text-gray-400 self-start max-w-4xl">
                            Type a celebrity's name here. The AI will add them to your primary image based on your prompt below.
                        </p>
                        <input
                            type="text"
                            value={celebrityName}
                            onChange={(e) => setCelebrityName(e.target.value)}
                            placeholder="e.g., Keanu Reeves, Taylor Swift"
                            className="w-full max-w-4xl p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none transition"
                            disabled={!originalImage || isLoading || !!secondaryImage}
                        />
                        {secondaryImage && <p className="text-yellow-400 text-sm self-start">Celebrity feature is disabled when a secondary image is used.</p>}
                    </div>
                     <div className="text-center pt-2">
                         <p className="text-orange-200 italic text-lg">&ldquo;{quote}&rdquo;</p>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-4">
                   <h2 className="text-xl sm:text-2xl font-semibold text-orange-400 self-start">3. Describe Your Edit</h2>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={getPromptPlaceholder()}
                        className="w-full max-w-4xl p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none transition h-24 resize-none"
                        disabled={!originalImage || isLoading}
                    />
                    <button
                        onClick={handleGenerateClick}
                        disabled={!originalImage || !prompt.trim() || isLoading}
                        className="w-full max-w-sm py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold rounded-md hover:opacity-90 transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                    >
                        {isLoading ? (
                            <>
                                <Spinner /> <span className="ml-2">Generating...</span>
                            </>
                        ) : (
                            `Generate (Cost: ${editCost} Credits)`
                        )}
                    </button>
                </div>
                
                <div className="w-full flex flex-col items-center gap-4">
                     <h2 className="text-xl sm:text-2xl font-semibold text-orange-400 self-start">4. Your Stupified Image</h2>
                    <div className="w-full h-80 sm:h-[500px] border-2 border-gray-600 rounded-lg flex flex-col items-center justify-center bg-black bg-opacity-20 overflow-hidden">
                        {isLoading && (
                            <div className="flex flex-col items-center text-gray-400">
                                <Spinner />
                                <p className="mt-2">Creating magic...</p>
                            </div>
                        )}
                        {error && !isLoading && (
                            <p className="text-red-400 text-center px-4">{error}</p>
                        )}
                        {generatedImage && !isLoading && (
                            <div className="flex flex-col items-center justify-center h-full w-full">
                                <img src={isWatermarkRemoved ? generatedImage : watermarkedImage} alt="Generated" className="max-h-full max-w-full object-contain" />
                            </div>
                        )}
                        {!isLoading && !generatedImage && !error && (
                             <p className="text-gray-500">Your new image will appear here</p>
                        )}
                    </div>
                    {generatedImage && !isLoading && (
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-2">
                            <button onClick={handleDownload} className="w-full sm:w-auto px-6 py-2 bg-orange-600 text-white font-semibold rounded-md hover:bg-orange-500 transition">
                                Download Image
                            </button>
                            {!isWatermarkRemoved && (
                                <button onClick={handleRemoveWatermark} className="w-full sm:w-auto px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition">
                                    Remove Watermark (₹1)
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageWorkspace;