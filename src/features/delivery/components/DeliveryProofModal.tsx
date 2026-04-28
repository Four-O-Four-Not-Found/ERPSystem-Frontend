import React, {
	useMemo,
	useRef,
	useState,
	useCallback,
	useEffect,
} from "react";
import {
	faCamera,
	faArrowsRotate,
	faCheck,
	faXmark,
	faSpinner,
	faExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "sonner";

interface DeliveryProofModalProps {
	deliveryId: string;
	referenceLabel?: string;
	status: string;
	onConfirm: (photo: File, notes: string) => void;
	onCancel: () => void;
	isSubmitting: boolean;
}

const ACCEPTED_IMAGE_MIME_TYPES = new Set([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif",
]);

function isSupportedImageFile(file: File) {
	const mimeType = file.type.toLowerCase();
	const fileName = file.name.toLowerCase();

	return (
		mimeType.startsWith("image/") ||
		ACCEPTED_IMAGE_MIME_TYPES.has(mimeType) ||
		fileName.endsWith(".jpg") ||
		fileName.endsWith(".jpeg") ||
		fileName.endsWith(".png") ||
		fileName.endsWith(".webp") ||
		fileName.endsWith(".gif")
	);
}

export const DeliveryProofModal: React.FC<DeliveryProofModalProps> = ({
	deliveryId,
	referenceLabel,
	status,
	onConfirm,
	onCancel,
	isSubmitting,
}) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [stream, setStream] = useState<MediaStream | null>(null);
	const [capturedImage, setCapturedImage] = useState<string | null>(null);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [notes, setNotes] = useState("");
	const [isUploading, setIsUploading] = useState(false);
	const [cameraError, setCameraError] = useState<string | null>(null);

	const previewUrl = useMemo(() => {
		if (selectedFile) {
			return URL.createObjectURL(selectedFile);
		}
		return capturedImage;
	}, [capturedImage, selectedFile]);

	useEffect(() => {
		return () => {
			if (previewUrl?.startsWith("blob:")) {
				URL.revokeObjectURL(previewUrl);
			}
		};
	}, [previewUrl]);

	const startCamera = useCallback(async () => {
		try {
			setCameraError(null);
			const newStream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: "environment" },
				audio: false,
			});
			setStream(newStream);
			if (videoRef.current) {
				videoRef.current.srcObject = newStream;
			}
		} catch (err) {
			console.error("Error accessing camera:", err);
			setCameraError("Unable to access camera. Please check permissions.");
			toast.error("Camera access denied");
		}
	}, []);

	useEffect(() => {
		startCamera();
		return () => {
			if (stream) {
				stream.getTracks().forEach((track) => track.stop());
			}
		};
	}, []);

	const capturePhoto = () => {
		if (videoRef.current && canvasRef.current) {
			const context = canvasRef.current.getContext("2d");
			if (context) {
				canvasRef.current.width = videoRef.current.videoWidth;
				canvasRef.current.height = videoRef.current.videoHeight;
				context.drawImage(videoRef.current, 0, 0);
				const imageData = canvasRef.current.toDataURL("image/jpeg", 0.8);
				setCapturedImage(imageData);
				setSelectedFile(null);

				// Stop camera after capture to save resources
				if (stream) {
					stream.getTracks().forEach((track) => track.stop());
					setStream(null);
				}
			}
		}
	};

	const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		if (!isSupportedImageFile(file)) {
			toast.error(
				"Please upload a valid image file (JPG, JPEG, PNG, GIF, or WEBP).",
			);
			event.target.value = "";
			return;
		}

		if (stream) {
			stream.getTracks().forEach((track) => track.stop());
			setStream(null);
		}

		setCapturedImage(null);
		setSelectedFile(file);
	};

	const openFilePicker = () => {
		fileInputRef.current?.click();
	};

	const retake = () => {
		setCapturedImage(null);
		setSelectedFile(null);
		startCamera();
	};

	const handleConfirm = async () => {
		const activeFile = selectedFile;
		if (!capturedImage && !activeFile) return;

		setIsUploading(true);
		try {
			if (activeFile) {
				await onConfirm(activeFile, notes);
				setIsUploading(false);
				return;
			}

			// Convert the camera capture into a real JPEG file so the backend
			// receives a proper multipart image upload.
			const response = await fetch(capturedImage as string);
			const blob = await response.blob();
			const file = new File([blob], `delivery-proof-${deliveryId}.jpg`, {
				type: blob.type || "image/jpeg",
			});

			if (!isSupportedImageFile(file)) {
				throw new Error("Captured media is not a supported image format.");
			}

			await onConfirm(file, notes);
		} catch (error: any) {
			console.error("Upload error:", error);
			toast.error(`Failed to process image: ${error.message}`);
		} finally {
			setIsUploading(false);
		}
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
			<div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
				<div className="bg-black p-6 text-white flex items-center justify-between">
					<div>
						<h3 className="text-xl font-bold tracking-tight truncate max-w-[200px] sm:max-w-none">
							Delivery Proof
						</h3>
						<p className="text-xs font-medium text-slate-400 capitalize truncate max-w-[200px] sm:max-w-none">
							Status: {status.replace("_", " ")} •{" "}
							{referenceLabel || `Order ID: ${deliveryId}`}
						</p>
					</div>
					<button
						onClick={onCancel}
						className="p-2 hover:bg-white/10 rounded-full transition-colors"
					>
						<FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
					</button>
				</div>

				<div className="p-6">
					<div className="mb-4 flex flex-wrap gap-2">
						<button
							type="button"
							onClick={openFilePicker}
							className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
						>
							Add
						</button>
						<input
							ref={fileInputRef}
							type="file"
							accept="image/*,.jpg,.jpeg,.png,.gif,.webp"
							className="hidden"
							onChange={handleFileSelected}
						/>
						<div className="text-xs font-medium text-slate-500">
							Accepted: JPG, JPEG, PNG, GIF, WEBP
						</div>
					</div>

					<div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100 border-2 border-dashed border-slate-200">
						{!previewUrl ? (
							<>
								<video
									ref={videoRef}
									autoPlay
									playsInline
									className="h-full w-full object-cover"
								/>
								{cameraError ? (
									<div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
										<FontAwesomeIcon
											icon={faExclamation}
											className="h-10 w-10 text-red-500 mb-2"
											style={{ fontSize: "40px" }}
										/>
										<p className="text-sm font-semibold text-slate-900">
											{cameraError}
										</p>
										<button
											onClick={startCamera}
											className="mt-4 px-4 py-2 bg-black text-white rounded-xl text-sm font-bold"
										>
											Retry Camera
										</button>
									</div>
								) : (
									<button
										onClick={capturePhoto}
										className="absolute bottom-6 left-1/2 -translate-x-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-xl active:scale-90 transition-transform"
									>
										<div className="h-12 w-12 rounded-full border-4 border-black" />
									</button>
								)}
							</>
						) : (
							<div className="h-full w-full relative">
								<img
									src={previewUrl}
									className="h-full w-full object-cover"
									alt="Proof"
								/>
								<button
									onClick={retake}
									className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-black/70 transition-colors"
								>
									<FontAwesomeIcon
										icon={faArrowsRotate}
										style={{ fontSize: "14px" }}
									/>
									Retake
								</button>
							</div>
						)}
						<canvas ref={canvasRef} className="hidden" />
					</div>

					<div className="mt-6 space-y-4">
						<div>
							<label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-1.5 block">
								Notes (Optional)
							</label>
							<textarea
								value={notes}
								onChange={(e) => setNotes(e.target.value)}
								className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-black focus:ring-0 transition-colors"
								placeholder="Add any details about the delivery drop-off..."
								rows={3}
							/>
						</div>

						<div className="flex gap-3">
							<button
								onClick={onCancel}
								className="flex-1 rounded-2xl border border-slate-200 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
							>
								Close
							</button>
							<button
								onClick={handleConfirm}
								disabled={
									(!capturedImage && !selectedFile) ||
									isUploading ||
									isSubmitting
								}
								className="flex-[2] flex items-center justify-center gap-2 rounded-2xl bg-black py-3.5 text-sm font-bold text-white shadow-lg active:scale-[0.98] disabled:opacity-50 transition-all"
							>
								{isUploading || isSubmitting ? (
									<FontAwesomeIcon
										icon={faSpinner}
										spin
										className="h-5 w-5"
										style={{ fontSize: "20px" }}
									/>
								) : (
									<>
										<FontAwesomeIcon
											icon={faCheck}
											style={{ fontSize: "18px" }}
										/>
										<span>Add</span>
									</>
								)}
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
