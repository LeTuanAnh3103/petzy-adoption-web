const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');
const { emitAdminNotification } = require('../utils/socketHelper');

exports.googleCallback = (req, res) => {
    if (!req.user.isActive) {
        return res.redirect(`http://localhost:5173/login?error=banned`);
    }
    const payload = { user: { id: req.user.id } };
    jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: '5h' },
        (err, token) => {
            if (err) throw err;
            res.redirect(`http://localhost:5173/auth/callback?token=${token}`);
        }
    );
};

exports.register = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        // Generate verification code
        const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        const verificationCodeExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        user = new User({ 
            name, 
            email, 
            password,
            isEmailVerified: false,
            verificationCode,
            verificationCodeExpires
        });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();

        // Send verification email
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.GMAIL_USER,
                    pass: process.env.GMAIL_PASS
                }
            });

            await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: email,
                subject: 'Email Verification - Pet Adoption Platform',
                html: `
                    <h2>Welcome to Pet Adoption Platform!</h2>
                    <p>Your verification code is:</p>
                    <h3 style="color: #2a9d8f; font-size: 28px; letter-spacing: 2px;">${verificationCode}</h3>
                    <p style="margin: 20px 0;">
                        Hoặc <a href="http://localhost:5173/verify-email?email=${encodeURIComponent(email)}&code=${verificationCode}" style="color: #2a9d8f; text-decoration: none; font-weight: bold;">ấn vào link này để xác nhận</a>
                    </p>
                    <p style="color: #999; font-size: 14px;">⏱️ 5 phút là hết hạn mã này</p>
                    <p style="margin-top: 30px; color: #666; font-size: 12px;">If you didn't register, please ignore this email.</p>
                `
            });
        } catch (emailErr) {
            console.error('Failed to send verification email:', emailErr);
            // Don't fail the registration, just log the error
        }

        res.json({ 
            msg: 'Registration successful! Please check your email to verify your account.',
            email: email
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email }).select('+password +isActive +isEmailVerified');
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });
        
        // Check if email is verified
        if (!user.isEmailVerified) {
            return res.status(403).json({ 
                msg: 'Please verify your email first. Check your inbox for the verification code.',
                requiresVerification: true,
                email: email
            });
        }
        
        if (!user.isActive) {
            return res.status(403).json({ msg: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.' });
        }
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ 
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(404).json({ msg: 'User not found' });

        const token = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 3600000;
        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
        const mailOptions = {
            to: user.email,
            from: process.env.EMAIL_USER,
            subject: 'Petzy Password Reset',
            text: `Please click on the following link to reset your password:\n\nhttp://localhost:5173/reset-password/${token}\n\n`
        };
        await transporter.sendMail(mailOptions);
        res.json({ msg: 'An e-mail has been sent with further instructions.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const user = await User.findOne({
            resetPasswordToken: req.params.token,
            resetPasswordExpires: { $gt: Date.now() },
        });
        if (!user) return res.status(400).json({ msg: 'Password reset token is invalid or has expired.' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        res.json({ msg: 'Password has been updated.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Đổi mật khẩu khi đã đăng nhập
exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ msg: 'Current password and new password are required' });
    }

    try {
        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Current password is incorrect' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ msg: 'Password updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};
exports.updateProfile = async (req, res) => {
    const { name } = req.body;
    
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Cập nhật tên
        if (name) user.name = name;

        // Cập nhật avatar nếu có file mới
        if (req.file) {
            // Xóa ảnh cũ trên Cloudinary (nếu không phải ảnh mặc định)
            if (user.avatarUrl && user.avatarUrl.includes('cloudinary.com')) {
                try {
                    // Lấy public_id từ URL (ví dụ: user_avatars/avatar-123456)
                    const urlParts = user.avatarUrl.split('/');
                    const filename = urlParts[urlParts.length - 1].split('.')[0];
                    const folder = urlParts[urlParts.length - 2];
                    const publicId = `${folder}/${filename}`;
                    
                    await cloudinary.uploader.destroy(publicId);
                } catch (err) {
                    console.error("Failed to delete old avatar from Cloudinary:", err);
                }
            }
            
            // Gán ảnh mới từ Cloudinary (multer-storage-cloudinary đã upload)
            user.avatarUrl = req.file.path;
        }

        await user.save();
        res.json(user); // Trả về thông tin user đã cập nhật

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Email verification
exports.verifyEmail = async (req, res) => {
    const { email, code } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'User not found' });

        if (user.isEmailVerified) {
            return res.status(400).json({ msg: 'Email already verified' });
        }

        // Check if code is correct and not expired
        if (user.verificationCode !== code) {
            return res.status(400).json({ msg: 'Invalid verification code' });
        }

        if (user.verificationCodeExpires < new Date()) {
            return res.status(400).json({ msg: 'Verification code expired' });
        }

        // Mark email as verified
        user.isEmailVerified = true;
        user.verificationCode = null;
        user.verificationCodeExpires = null;
        await user.save();

        res.json({ msg: 'Email verified successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Resend verification code
exports.resendVerification = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'User not found' });

        if (user.isEmailVerified) {
            return res.status(400).json({ msg: 'Email already verified' });
        }

        // Generate new verification code
        const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        user.verificationCode = verificationCode;
        user.verificationCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        // Send verification email
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.GMAIL_USER,
                    pass: process.env.GMAIL_PASS
                }
            });

            await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: email,
                subject: 'Email Verification Code - Pet Adoption Platform',
                html: `
                    <h2>Email Verification</h2>
                    <p>Your new verification code is:</p>
                    <h3 style="color: #2a9d8f; font-size: 28px; letter-spacing: 2px;">${verificationCode}</h3>
                    <p style="margin: 20px 0;">
                        Hoặc <a href="http://localhost:5173/verify-email?email=${encodeURIComponent(email)}&code=${verificationCode}" style="color: #2a9d8f; text-decoration: none; font-weight: bold;">ấn vào link này để xác nhận</a>
                    </p>
                    <p style="color: #999; font-size: 14px;">⏱️ 5 phút là hết hạn mã này</p>
                `
            });
        } catch (emailErr) {
            console.error('Failed to send verification email:', emailErr);
        }

        res.json({ msg: 'Verification code sent' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Lấy thông tin public profile của user (xem profile người khác)
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password -email -resetPasswordToken -resetPasswordExpires -verificationCode -verificationCodeExpires');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        // Trả về thông tin công khai
        res.json({
            id: user._id,
            name: user.name,
            avatarUrl: user.avatarUrl,
            role: user.role,
            isActive: user.isActive,
            reliabilityScore: user.reliabilityScore,
            successfulAdoptions: user.successfulAdoptions,
            averageFeedbackRating: user.averageFeedbackRating,
            totalFeedbacks: user.totalFeedbacks,
            createdAt: user.createdAt
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Cập nhật reliability score sau khi nhận feedback
exports.calculateReliabilityScore = async (userId) => {
    try {
        const AdoptionFeedback = require('../models/AdoptionFeedback');
        const feedbacks = await AdoptionFeedback.find({ receiverId: userId });
        
        let totalRating = 0;
        let count = feedbacks.length;
        
        if (count > 0) {
            feedbacks.forEach(f => {
                totalRating += f.rating || 5;
            });
            totalRating = totalRating / count;
        } else {
            totalRating = 5;
        }
        
        // Tính reliability score (0-5)
        // Dựa trên feedback rating + số adoption thành công
        const user = await User.findById(userId);
        const baseScore = totalRating;
        const adoptionBonus = Math.min(user.successfulAdoptions * 0.1, 0.5); // Max +0.5 từ adoptions
        
        let reliabilityScore = baseScore + adoptionBonus;
        reliabilityScore = Math.min(reliabilityScore, 5); // Max 5 điểm
        reliabilityScore = Math.max(reliabilityScore, 0); // Min 0 điểm
        
        // Cập nhật user
        user.reliabilityScore = Math.round(reliabilityScore * 10) / 10; // Round đến 1 chữ số thập phân
        user.averageFeedbackRating = Math.round(totalRating * 10) / 10;
        user.totalFeedbacks = count;
        await user.save();
        
        return user.reliabilityScore;
    } catch (err) {
        console.error('Error calculating reliability score:', err.message);
    }
};