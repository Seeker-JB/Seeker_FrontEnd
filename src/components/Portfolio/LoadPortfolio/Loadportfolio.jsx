import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import profileService from "../../../services/profileService";

import PortfolioUser_1 from "../PortfolioUser/PortfolioUser_1";
import PortfolioUser_2 from "../PortfolioUser/PortfolioUser_2";
import PortfolioBusiness from "../PortfolioBusiness/PortfolioBusiness";

export default function LoadPortfolio() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { id } = useParams(); // optional id from route

    const localUserId = localStorage.getItem("userId");

    useEffect(() => {
        // Determine target ID
        const targetId = id || localUserId;

        if (!targetId) {
            navigate("/login");
            return;
        }

        loadProfile(targetId);

    }, [id, localUserId, navigate]);

    const loadProfile = async (targetId) => {
        try {
            console.log('Loading profile for ID:', targetId);
            const profileData = await profileService.getProfileById(targetId);
            console.log('Profile loaded successfully:', profileData);
            setProfile(profileData);
            setLoading(false);
        } catch (error) {
            console.error('Error loading profile:', error);
            navigate("/login");
        }
    }


    if (loading) return <p>Loading portfolio...</p>;

    if (!profile) return <p>Profile not found</p>;

    // Decide which portfolio component to render based on role
    if (profile.role === "USER") {
        if (profile.portfolio === 1) {
            return <PortfolioUser_1 profile={profile} loadProfile={loadProfile} />;
        } else {
            return <PortfolioUser_2 profile={profile} loadProfile={loadProfile} />;
        }
    }

    if (profile.role === "BUSINESS") {
        return <PortfolioBusiness profile={profile} loadProfile={loadProfile} />;
    }

    return <p>Invalid role or profile not found</p>;
}
