import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player/youtube';
import axios from 'axios';

// API Key (duplicated for independence)
const API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'demo_key';
const BASE_URL = 'https://api.themoviedb.org/3';

const WatchPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [trailer, setTrailer] = useState('');
    const [loading, setLoading] = useState(true);
    const [showControls, setShowControls] = useState(true);
    const controlsTimeoutRef = useRef(null);

    useEffect(() => {
        const fetchTrailer = async () => {
            try {
                const response = await axios.get(`${BASE_URL}/movie/${id}/videos`, {
                    params: { api_key: API_KEY },
                });

                const trailerVid = response.data.results.find(
                    (vid) => vid.site === 'YouTube' && vid.type === 'Trailer'
                );

                if (trailerVid) {
                    setTrailer(trailerVid.key);
                }
            } catch (error) {
                console.error('Error fetching trailer:', error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchTrailer();
        }
    }, [id]);

    useEffect(() => {
        const handleMouseMove = () => {
            setShowControls(true);
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }
            controlsTimeoutRef.current = setTimeout(() => {
                setShowControls(false);
            }, 3000);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }
        };
    }, []);

    const handleBack = () => {
        navigate(-1);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center w-screen h-screen bg-black text-white">
                <div className="w-12 h-12 border-4 border-gray-600 border-t-red-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!trailer) {
        return (
            <div className="flex flex-col items-center justify-center w-screen h-screen bg-black text-white">
                <h1 className="text-2xl mb-4">Content not available</h1>
                <button
                    onClick={handleBack}
                    className="px-6 py-2 bg-white text-black rounded font-bold hover:bg-gray-200"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="relative w-screen h-screen bg-black overflow-hidden">
            {/* Back Button Overlay */}
            <div
                className={`absolute top-0 left-0 w-full p-6 z-20 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'
                    }`}
            >
                <button
                    onClick={handleBack}
                    className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span className="text-xl font-semibold">Back to Browse</span>
                </button>
            </div>

            <ReactPlayer
                url={`https://www.youtube.com/watch?v=${trailer}`}
                width="100%"
                height="100%"
                playing={true}
                controls={true}
                config={{
                    youtube: {
                        playerVars: { showinfo: 1, autoplay: 1, modestbranding: 1 }
                    }
                }}
                onEnded={handleBack}
            />
        </div>
    );
};

export default WatchPage;
