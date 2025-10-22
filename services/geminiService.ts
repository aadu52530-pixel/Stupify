import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImage = async (
    primaryImage: { base64: string; mimeType: string },
    prompt: string,
    secondaryImage?: { base64: string; mimeType: string },
    celebrityName?: string
): Promise<string> => {
    try {
        const parts: any[] = [
            {
                inlineData: {
                    data: primaryImage.base64,
                    mimeType: primaryImage.mimeType,
                },
            },
        ];

        let finalText: string;

        if (secondaryImage) {
            parts.push({
                inlineData: {
                    data: secondaryImage.base64,
                    mimeType: secondaryImage.mimeType,
                },
            });
            finalText = `**ABSOLUTE MANDATE: PRESERVE FACIAL IDENTITY**
- **Non-Negotiable Rule:** The single most important instruction is to perfectly preserve the facial features, likeness, and identity of any person from the source images.
- **DO NOT GENERATE NEW FACES.** The faces in the output image must be identical to the faces in the input images. The individuals must be unmistakably recognizable.
- **Any modification that alters the core facial structure or identity is a failure.** This rule overrides all other creative instructions.

**Task: Advanced Photorealistic Scene Generation**

You are a world-class digital artist. Your task is to generate a **completely new, single, coherent, and photorealistic image** based on the user's instruction, using elements from the two provided images, while strictly adhering to the absolute mandate above.

**User Instruction:** "${prompt}"

**Core Task Rules:**
1.  **Generate New Scenes, Not Collages:** Do NOT simply copy, paste, or overlay elements. You must generate a new scene from scratch that intelligently integrates the subjects and environments.
2.  **Subject Integration:** Identify the primary subject(s) in each image. Re-create them in the new scene according to the prompt, keeping their faces identical.
3.  **Posing and Interaction:** If the prompt describes an interaction (e.g., hugging, talking, standing together), you MUST generate entirely new poses and body positions for the subjects to make the interaction look natural and believable, but their faces must remain unchanged.
4.  **Environment Blending:** If the prompt involves placing a subject in a new background, you must perfectly match the lighting, shadows, perspective, scale, and depth of field of the new environment. The subject must look like it was originally photographed there.
5.  **Maintain Realism:** The final image must be of the highest photorealistic quality. All elements must blend seamlessly.

Execute the user's instruction with maximum creativity and realism, with the preservation of facial identity as your unwavering top priority.`;
        } else if (celebrityName) {
             finalText = `**ABSOLUTE MANDATE: PRESERVE FACIAL IDENTITY OF ORIGINAL SUBJECTS**
- **Non-Negotiable Rule:** The single most important instruction is to perfectly preserve the facial features, likeness, and identity of any person from the **source image**.
- **DO NOT GENERATE NEW FACES for people already in the photo.** The faces of original subjects in the output image must be identical to their faces in the input image. They must be unmistakably recognizable.
- **Any modification that alters the core facial structure or identity of an original subject is a failure.** This rule overrides all other creative instructions.

**Task: Photorealistic Image Manipulation with Celebrity Addition**

**Primary Goal:** Add a photorealistic, recognizable depiction of the celebrity "${celebrityName}" into the source image, following the user's instructions below.

**User Instruction:** "${prompt}"

**Core Task Rules:**
1.  **Celebrity Likeness:** You MUST generate a high-fidelity, recognizable likeness of ${celebrityName}. The generated celebrity must look authentic.
2.  **Seamless Integration:** The added celebrity must be seamlessly integrated into the image, perfectly matching the original's lighting, shadows, perspective, and quality. They should look like they were part of the original scene.
3.  **Adherence to Prompt:** The pose, position, and action of the celebrity must follow the user's instruction.
4.  **Preserve Originals:** Do not alter the original subjects of the photo unless specifically instructed by the prompt, and always adhere to the absolute mandate regarding their facial identity.

The final image must be a high-quality, photorealistic edit that looks completely natural.`;
        } else {
             finalText = `**ABSOLUTE MANDATE: PRESERVE FACIAL IDENTITY**
- **Non-Negotiable Rule:** The single most important instruction is to perfectly preserve the facial features, likeness, and identity of any person from the **source image**.
- **DO NOT GENERATE NEW FACES.** If a person's face is visible, it must remain identical in the output image. The individual must be unmistakably recognizable.
- **Any modification that alters the core facial structure or identity is a failure.** This rule overrides all other creative instructions.

**Task: Photorealistic Image Manipulation**

Follow the user's instruction with precision and creativity, while strictly adhering to the absolute mandate above: "${prompt}".

**Core Task Rules:**
1.  **Seamless Integration:** Any added or modified elements must be seamlessly integrated into the image, perfectly matching the original's lighting, shadows, perspective, and quality.
2.  **Context-Aware Fills:** When removing elements, intelligently fill in the removed space with a realistic, context-aware background that matches the surroundings.

**Capabilities:**
- **Adding Elements:** You can add **any** object, accessory, or feature.
- **Removing Elements:** You can remove **any** object, person, or background feature.
- **Modifying Subjects:** You can change the pose, position, or expression, but you must adhere to the absolute mandate of preserving their facial identity.

The final image must be a high-quality, photorealistic edit that looks completely natural.`;
        }

        parts.push({ text: finalText });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        throw new Error("No image was generated by the model.");

    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image. The model may be unavailable or the request may have been blocked.");
    }
};