import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dateFilter.js";
import XLSX from "xlsx";

// add expense
export const addExpense = async (req, res) => {
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;

    try {
        if (!description || !amount || !category || !date) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }
        const newExpense = new expenseModel({
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        });
        await newExpense.save();
        res.status(201).json({
            success: true,
            message: "Expense added successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while adding the expense."
        });
    }
}

// to get all expenses of a user
export async function getAllExpenses(req, res) {
    const userId = req.user._id;
    try {
        const expense = await expenseModel.find({ userId }).sort({ date: -1 });
        res.status(200).json(expense);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching the expenses."
        });
    }
}

// to update an expense
export async function updateExpense(req, res) {
    const {id} = req.params;
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;
    try {
       const updatedExpense = await expenseModel.findOneAndUpdate({
                    _id: id, userId
            },{description, amount },{new: true}
        ); 
        if (!updatedExpense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found or you are not authorized to update it."
            });
        }
        res.status(200).json({
            success: true,
            message: "Expense updated successfully.",
            data: updatedExpense
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while updating the expense."
        });
    }
}

// to delete an expense
export async function deleteExpense(req, res) {
    try {
       const expense = await expenseModel.findByIdAndDelete({_id: req.params.id}); 
       if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found or you are not authorized to delete it."
            });
        }
        res.status(200).json({
            success: true,
            message: "Expense deleted successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while deleting the expense."
        });
    }
}

// to download the data in excel sheet
// export async function downloadExpenseExcel(req, res) {
//     const userId = req.user._id;
//     try {
//         const expense = await expenseModel.find({ userId }).sort({ date: -1 });
//         // convert the data to excel format and send as response
//         const plainData = expense.map((exp) => ({
//             Description: exp.description,
//             Amount: exp.amount,
//             Category: exp.category,
//             Date: new Date(exp.date).toLocaleDateString(),
//         }));
//         const worksheet = XLSX.utils.json_to_sheet(plainData);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "expenseModel");
//         XLSX.writeFile(workbook, "expense_details.xlsx");
//         res.download("expense_details.xlsx");
//     }
//     catch (error) {
//         console.log(error);
//         res.status(500).json({
//             success: false,
//             message: "An error occurred while downloading the expense data."
//         });
//     }
// }

// to download the data in excel sheet
export async function downloadExpenseExcel(req, res) {
    const userId = req.user._id;
    try {
        const expense = await expenseModel.find({ userId }).sort({ date: -1 });
        // convert the data to excel format and send as response
        const plainData = expense.map((exp) => ({
            Description: exp.description,
            Amount: exp.amount,
            Category: exp.category,
            Date: new Date(exp.date).toLocaleDateString(),
        }));
        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "expenseModel");

        // --- CHANGE START: Hard drive ki jagah Memory (Buffer) use kar rahe hain ---
        const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

        res.setHeader("Content-Disposition", 'attachment; filename="expense_details.xlsx"');
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        
        return res.send(buffer);
        // --- CHANGE END ---
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while downloading the expense data."
        });
    }
}

// to get expense overview 
export async function getExpenseOverview(req, res) {
    try {
        const userId = req.user._id;
        const {range = "monthly"}= req.query;
        const { start, end } = getDateRange(range);

        const expense = await expenseModel.find({
            userId,
            date: { $gte: start, $lte: end }
        }).sort({ date: -1 });

        const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);
        const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
        const numberOfTransactions = expense.length;
        const recentTransactions = expense.slice(0, 5);

        res.status(200).json({
            success: true,
            message: "Expense overview fetched successfully.",
            data: {
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching the expense overview."
        });
    }
}

