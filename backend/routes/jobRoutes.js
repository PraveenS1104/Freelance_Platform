import express from "express";
import multer from "multer";
import crypto from "crypto";
import supabase from "../supabaseClient.js";

const router = express.Router();

/* ---------------- FILE UPLOAD CONFIG ---------------- */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

/* ---------------- TEST ROUTE ---------------- */
router.get("/test", (req, res) => {
  res.json({ message: "Job route working ✅" });
});

/* ---------------- POST JOB ---------------- */
router.post("/post-job", upload.array("files"), async (req, res) => {
  try {
    /* ---------- AUTH VALIDATION ---------- */
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: "Authorization header missing" });
    }

    const token = authHeader.replace("Bearer ", "");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    /* ---------- BODY DATA ---------- */
    const {
      jobTitle,
      category,
      otherCategory,
      description,
      address,
      pincode,
      startDate,
      endDate,
      contactEmail,
      primaryPhone,
      alternativePhone,
      linkedIn,
      latitude,
      longitude,
    } = req.body;

    /* ---------- VALIDATION ---------- */
    if (!jobTitle || !category) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    /* ---------- FILE UPLOAD ---------- */
    const fileUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileName = `${crypto.randomUUID()}-${file.originalname}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("job-files")
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error(uploadError);
          throw new Error("File upload failed");
        }

        const { data: publicUrlData } = supabase.storage
          .from("job-files")
          .getPublicUrl(filePath);

        fileUrls.push(publicUrlData.publicUrl);
      }
    }

    /* ---------- INSERT JOB ---------- */
    const { error: insertError } = await supabase.from("jobs").insert([
      {
        client_id: user.id,
        job_title: jobTitle,
        category,
        other_category: category === "other" ? otherCategory : null,
        description,
        address,
        pincode,
        latitude,
        longitude,
        start_date: startDate,
        end_date: endDate,
        contact_email: contactEmail,
        primary_phone: primaryPhone,
        alternative_phone: alternativePhone,
        linkedin: linkedIn,
        file_urls: fileUrls,
      },
    ]);

    if (insertError) {
      console.error(insertError);
      throw new Error("Job insertion failed");
    }

    /* ---------- SUCCESS ---------- */
    res.status(201).json({
      message: "Job posted successfully ✅",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Server error",
      details: err.message,
    });
  }
});

export default router;
