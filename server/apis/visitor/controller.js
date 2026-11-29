const Visitor = require("../../models/visitor/model");
const generatePin = require("../../utilities/pinGenerator");

// exports.registerVisitor = async (req, res) => {
//   var errmsgs = []
//     if (!req.body.name)
//         errmsgs.push("name is required")
//     if (!req.body.email)
//         errmsgs.push("email is required")
//     if (!req.body.address)
//         errmsgs.push("address is required")
//     if (!req.body.purpose)
//         errmsgs.push("purpose is required!!")
//     if (!req.body.remarks)
//         errmsgs.push("remarks is required!!")

//     if (errmsgs.length > 0) {
//         res.send({
//             status: 422,
//             success: false,
//             message: errmsgs
//         })
//     }
//     else{
//         try {
//         const { name, email, address, contact, purpose, remarks } = req.body;

//         let photoPath = req.file ? req.file.path : null;

//         let pin;
//         let exists = true;

//         while (exists) {
//         pin = generatePin();
//         exists = await Visitor.findOne({ pin });
//         }

//         const visitor = new Visitor({
//         name,
//         email,
//         address,
//         contact,
//         purpose,
//         remarks,
//         photo: photoPath,
//         pin
//         });

//         await visitor.save();

//         res.status(201).json({
//         message: "Visitor registered successfully",
//         data: visitor,
//         pin: pin
//         });

//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
//     }
// };

// exports.registerVisitor = async (req, res) => {
//   try {
//     const { name, email, address, contact, purpose, remarks, description } = req.body;

//     const photoUrl = req.file ? req.file.path : null;

//     let pin;
//     let exists = true;

//     while (exists) {
//       pin = generatePin();
//       exists = await Visitor.findOne({ pin });
//     }

//     const visitor = new Visitor({
//       name,
//       email,
//       address,
//       contact,
//       purpose,
//       remarks,
//       photo: photoUrl,
//       description,
//       pin
//     });

//     await visitor.save();

//     res.status(201).json({
//       message: "Visitor registered successfully",
//       data: visitor
//     });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// 🔄 UPDATE STATUS BY PIN
exports.updateStatusByPin = async (req, res) => {
  try {
    const { pin } = req.params;
    const { status } = req.body;

    const allowedStatus = ["ACTIVE", "COMPLETED", "EXPIRED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    const visitor = await Visitor.findOne({ pin });

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: "Visitor not found"
      });
    }

    // ❌ prevent changing completed
    if (visitor.status === "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Visitor already completed"
      });
    }

    visitor.status = status;
    await visitor.save();

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: visitor
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// exports.registerVisitor = async (req, res) => {
//   try {
//     const { name, email, address, contact, purpose, remarks, description } = req.body;

//     const photoUrl = req.file ? req.file.path : null;

//     let pin;
//     let exists = true;

//     while (exists) {
//       pin = await generatePin();
//       exists = await Visitor.findOne({ pin });
//     }

//     // ⏱️ Auto expire after 3 hours
//     const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

//     const visitor = new Visitor({
//       name,
//       email,
//       address,
//       contact,
//       purpose,
//       remarks,
//       photo: photoUrl,
//       description,
//       pin,
//       // ✅ path auto starts
//       path: ["Reception"],
//       status: "ACTIVE",      // ✅ new field
//       expiresAt              // ✅ expiry time
//     });

//     await visitor.save();

//     res.status(201).json({
//       message: "Visitor registered successfully",
//       data: visitor
//     });

//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

exports.registerVisitor = async (req, res) => {
  try {
    const { name, email, address, contact, purpose, remarks, description, members, vehicleNumber } = req.body;

    const photoUrl = req.file ? req.file.path : null;

    // 🔍 Check existing visitor
    // let existingVisitor = await Visitor.findOne({
    //   $or: [{ contact }, { email }]
    // });
    const matchConditions = [];
    if (contact) matchConditions.push({ contact });
    if (email) matchConditions.push({ email });
    let existingVisitor = null;
    if (matchConditions.length > 0) {
        existingVisitor = await Visitor.findOne({
            $or: matchConditions
        });
    }

    // ⏱️ Expiry
    const expiresAt = new Date();
    expiresAt.setHours(16, 30, 0, 0); // 4:30 PM

    // If already past 4:30 PM → set for next day
    if (new Date() > expiresAt) {
      expiresAt.setDate(expiresAt.getDate() + 1);
    }

    // 🔑 Always generate NEW PIN
    let pin;
    let exists = true;
    let attempts = 0;
    while (exists && attempts < 50) {
        pin = await generatePin();
        exists = await Visitor.findOne({ pin });
        attempts++;
    }
    if (exists) {
        return res.status(500).json({ error: "Unable to generate unique PIN. Try again." });
    }

    // 🔁 RETURNING VISITOR
    if (existingVisitor) {

      existingVisitor.count = (existingVisitor.count || 0) + 1;

      // 🔥 generate new visit entry
      const newVisit = {
        pin,
        date: new Date(),
        purpose
      };

      // ✅ push visit history
      existingVisitor.visits.push(newVisit);

      // ✅ update other details
      existingVisitor.name = name || existingVisitor.name;
      existingVisitor.email = email || existingVisitor.email;
      existingVisitor.address = address || existingVisitor.address;
      existingVisitor.members = members || existingVisitor.members;
      existingVisitor.vehicleNumber = vehicleNumber || existingVisitor.vehicleNumber;

      if (photoUrl) {
        existingVisitor.photo = photoUrl;
      }

      // ✅ update current session fields
      existingVisitor.pin = pin;
      existingVisitor.path = ["Reception"];
      existingVisitor.status = "ACTIVE";
      const expiresAt = new Date();
      expiresAt.setHours(16, 30, 0, 0); // 4:30 PM

      // If already past 4:30 PM → set for next day
      if (new Date() > expiresAt) {
        expiresAt.setDate(expiresAt.getDate() + 1);
      }

      existingVisitor.expiresAt = expiresAt;
      await existingVisitor.save();

      return res.status(200).json({
        message: "Returning visitor updated",
        data: existingVisitor
      });
    }

    const visitor = new Visitor({
      name,
      email,
      address,
      contact,
      purpose,
      remarks,
      photo: photoUrl,
      description,
      members: members || 1,
      vehicleNumber,

      count: 1,
      pin,

      visits: [
        {
          pin,
          date: new Date(),
          purpose
        }
      ],

      path: ["Reception"],
      status: "ACTIVE",
      expiresAt
    });

    await visitor.save();

    res.status(201).json({
      message: "Visitor registered successfully",
      data: visitor
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllVisitors = async (req, res) => {
  try {
    const visitors = await Visitor.find();
    res.json(visitors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getVisitorById = async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) return res.status(404).json({ message: "Not found" });

    res.json(visitor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateVisitor = async (req, res) => {
  try {
    const updateData = req.body;

    if (req.file) {
      updateData.photo = req.file.path;
    }

    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json(visitor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteVisitor = async (req, res) => {
  try {
    await Visitor.findByIdAndDelete(req.params.id);
    res.json({ message: "Visitor deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 🔍 GET VISITOR BY PIN
exports.getVisitorByPin = async (req, res) => {
  try {
    const { pin } = req.params;

    const visitor = await Visitor.findOne({ pin });

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: "Visitor not found with this PIN"
      });
    }

    res.json({
      success: true,
      data: visitor
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 🧭 ADD NEXT DESTINATION TO PATH
exports.addNextLocation = async (req, res) => {
  try {
    const { pin } = req.params;
    const { location } = req.body;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Location is required"
      });
    }

    const visitor = await Visitor.findOneAndUpdate(
      { pin },
      {
        $push: { path: location } // ✅ append
      },
      { new: true }
    );

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: "Visitor not found"
      });
    }

    res.json({
      success: true,
      message: "Location added to path",
      data: visitor
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🟢 GET ALL ACTIVE VISITORS
exports.getActiveVisitors = async (req, res) => {
  try {
    const visitors = await Visitor.find({ status: "ACTIVE" })
      .sort({ createdAt: -1 }); // latest first

    res.json({
      success: true,
      count: visitors.length,
      data: visitors
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};