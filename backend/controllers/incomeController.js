import incomeModel from "../models/incomeModel.js";
import XLSX from "xlsx";
import getDateRange from "../utils/dateFilter.js";


// add income
export async function addIncome(req, res) {
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;

    try {
        if (!description || !amount || !category || !date) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }
        const newIncome = new incomeModel({
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        });
        await newIncome.save();
        res.status(201).json({
            success: true,
            message: "Income added successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while adding the income."
        });
    }
}

// to get all income of a user
export async function getAllIncome(req, res) {
    const userId = req.user._id;
    try {
        const income = await incomeModel.find({ userId }).sort({ date: -1 });
        res.status(200).json(income);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching the incomes."
        });
    }
}

// to update an income
export async function updateIncome(req, res) {
    const {id} = req.params;
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;
    try {
       const updatedIncome = await incomeModel.findOneAndUpdate({
                    _id: id, userId
            },{description, amount },{new: true}
        ); 
        if (!updatedIncome) {
            return res.status(404).json({
                success: false,
                message: "Income not found or you are not authorized to update it."
            });
        }
        res.status(200).json({
            success: true,
            message: "Income updated successfully.",
            data: updatedIncome
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while updating the income."
        });
    }
}

// to delete an income
// export async function deleteIncome(req, res) {
//     try {
//        const income = await incomeModel.findByIdAndDelete({_id: req.params.id}); 
//        if (!income) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Income not found or you are not authorized to delete it."
//             });
//         }
//         res.status(200).json({
//             success: true,
//             message: "Income deleted successfully."
//         });
//     } catch (error) {
//         console.log(error);
//         res.status(500).json({
//             success: false,
//             message: "An error occurred while deleting the income."
//         });
//     }
// }
// to delete an income
export async function deleteIncome(req, res) {
    try {
        const userId = req.user._id; 
        // Security fix: Check for both ID and UserID
        const income = await incomeModel.findOneAndDelete({ _id: req.params.id, userId }); 

        if (!income) {
            return res.status(404).json({
                success: false,
                message: "Income not found or you are not authorized to delete it."
            });
        }
        res.status(200).json({
            success: true,
            message: "Income deleted successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while deleting the income."
        });
    }
}

// to download the data in excel sheet
// export async function downloadIncomeExcel(req, res) {
//     const userId = req.user._id;
//     try {
//         const income = await incomeModel.find({ userId }).sort({ date: -1 });
//         // convert the data to excel format and send as response
//         const plainData = income.map((inc) => ({
//             Description: inc.description,
//             Amount: inc.amount,
//             Category: inc.category,
//             Date: new Date(inc.date).toLocaleDateString(),
//         }));
//         const worksheet = XLSX.utils.json_to_sheet(plainData);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "incomeModel");
//         XLSX.writeFile(workbook, "income_details.xlsx");
//         res.download("income_details.xlsx");
//     }
//     catch (error) {
//         console.log(error);
//         res.status(500).json({
//             success: false,
//             message: "An error occurred while downloading the income data."
//         });
//     }
// }

// to download the data in excel sheet
export async function downloadIncomeExcel(req, res) {
    const userId = req.user._id;
    try {
        const income = await incomeModel.find({ userId }).sort({ date: -1 });
        // convert the data to excel format and send as response
        const plainData = income.map((inc) => ({
            Description: inc.description,
            Amount: inc.amount,
            Category: inc.category,
            Date: new Date(inc.date).toLocaleDateString(),
        }));
        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "incomeModel");

        // --- CHANGE START: Hard drive ki jagah Memory (Buffer) use kar rahe hain ---
        const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

        res.setHeader("Content-Disposition", 'attachment; filename="income_details.xlsx"');
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        
        return res.send(buffer);
        // --- CHANGE END ---
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while downloading the income data."
        });
    }
}

// to get income overview 
export async function getIncomeOverview(req, res) {
    try {
        const userId = req.user._id;
        const {range = "monthly"}= req.query;
        const { start, end } = getDateRange(range);

        const incomes = await incomeModel.find({
            userId,
            date: { $gte: start, $lte: end }
        }).sort({ date: -1 });

        const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
        const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
        const numberOfTransactions = incomes.length;
        const recentTransactions = incomes.slice(0, 9);

        res.status(200).json({
            success: true,
            message: "Income overview fetched successfully.",
            data: {
                totalIncome,
                averageIncome,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching the income overview."
        });
    }
}