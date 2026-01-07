import { useState } from "react";
import "./Spreadsheet.css";

///calculate SUM and AVERAGE
const calculateValue = (grid, formula) => {
    if (!formula || !formula.range) return "";

    const numbers = formula.range
        .map(({ row, col }) => grid[row]?.[col]?.value)
        .filter(v => v !== "" && !isNaN(v))
        .map(Number);

    if (numbers.length === 0) return "";

    switch (formula.type) {
        case "SUM":
            return numbers.reduce((a, b) => a + b, 0);

        case "AVG":
            return numbers.reduce((a, b) => a + b, 0) / numbers.length;

        default:
            return "";
    }
};
const recalculateGrid = (grid) => {
    const newGrid = [...grid];

    newGrid.forEach(row => {
        row.forEach(cell => {
            if (cell.formula) {
                cell.value = calculateValue(newGrid, cell.formula);
            }
        });
    });

    return newGrid;
};




function Spreadsheet() {
    //creating a 10*10 grid
    const [grid, setGrid] = useState(
        Array.from({ length: 10 }, () =>
            Array.from({ length: 10 }, () => ({
                value: "",
                bold: false,
                italic: false,
                formula: null,
                bgColor: ""
            }))
        )
    );

    const [selectedCell, setSelectedCell] = useState(null);
    const [copiedColumn, setCopiedColumn] = useState(null);
    const [copiedCell, setCopiedCell] = useState(null);



    ///heading for columns
    const ColumnName = (index) => {
        return String.fromCharCode(65 + index);
    };


    ///Add Row
    const addRow = () => {
        const columnsCount = grid[0].length;
        const newRow = Array.from({ length: columnsCount }, () => ({
            value: "",
            bold: false,
            italic: false,
            formula: null,
            bgColor: ""
        }));
        setGrid([...grid, newRow]);


    };
    //Delete Row
    const deleteRow = () => {
        if (!selectedCell) return;
        if (grid.length === 1) return;

        const newGrid = grid.filter(
            (_, rowIndex) => rowIndex !== selectedCell.row
        );

        setGrid(newGrid);
        setSelectedCell(null);
    };

    //add Column
    const addColumn = () => {
        const newGrid = grid.map(row => [
            ...row,
            {
                value: "",
                bold: false,
                italic: false,
                formula: null,
                bgColor: ""
            }
        ]);
        setGrid(newGrid);
    };
    //delete column
    const deleteColumn = () => {
        if (!selectedCell) return;
        if (grid[0].length === 1) return;


        const newGrid = grid.map(row =>
            row.filter((_, colIndex) => colIndex !== selectedCell.col)
        );

        setGrid(newGrid);
        setSelectedCell(null);
    };



    //make bold
    const makeBold = () => {
        if (!selectedCell) return;
        const newGrid = [...grid];
        const cell = newGrid[selectedCell.row][selectedCell.col];
        cell.bold = !cell.bold;
        setGrid(newGrid);
    };


    
    //make italic
    const makeItalic = () => {
        if (!selectedCell) return;

        const newGrid = [...grid];
        const cell = newGrid[selectedCell.row][selectedCell.col];

        cell.italic = !cell.italic;
        setGrid(newGrid);
    };

    ///ham is pe bgcolor apply kar rahe hai
    const applyColor = (color) => {
        if (!selectedCell) return;
        const newGrid = [...grid];
        newGrid[selectedCell.row][selectedCell.col].bgColor = color;
        setGrid(newGrid);
    };


    //puri column copy kar rahe hai
    const copyColumn = () => {
        if (!selectedCell) return;

        const colIndex = selectedCell.col;


        const columnCopy = grid.map(row => ({ ...row[colIndex] }));

        setCopiedColumn(columnCopy);
    };
    //puri column paste kar rahe hai
    const pasteColumn = () => {
        if (!selectedCell || !copiedColumn) return;

        const colIndex = selectedCell.col;
        const newGrid = [...grid];

        newGrid.forEach((row, rowIndex) => {
            row[colIndex] = { ...copiedColumn[rowIndex] };
        });

        setGrid(newGrid);
    };
    //single cell copy kar rahe hai
    const copyCell = () => {
        if (!selectedCell) return;

        const { row, col } = selectedCell;

        setCopiedCell({ ...grid[row][col] });
    };
    //single cell paste kar rahe hai
    const pasteCell = () => {
        if (!selectedCell || !copiedCell) return;

        const { row, col } = selectedCell;
        const newGrid = [...grid];

        newGrid[row][col] = { ...copiedCell };

        setGrid(newGrid);
    };



    //ye jo file hai ham json type main save karte hain
    const saveToJSON = () => {
        const dataStr = JSON.stringify(grid);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "spreadsheet-data.json";
        link.click();
        URL.revokeObjectURL(url);
    };

    const loadFromJSON = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();

        reader.readAsText(file);
        reader.onload = (event) => {
            const data = JSON.parse(event.target.result);
            setGrid(data);
        };
    };
    ///formula for sum
    const Sum = () => {
        if (!selectedCell) return;

        const { row, col } = selectedCell;
        const range = [];

        for (let r = 0; r < row; r++) {
            range.push({ row: r, col });
        }

        const newGrid = [...grid];
        newGrid[row][col] = {
            ...newGrid[row][col],
            formula: { type: "SUM", range }
        };

        setGrid(recalculateGrid(newGrid));
    };


    ///formula for Average
    const Average = () => {
        if (!selectedCell) return;

        const { row, col } = selectedCell;
        const range = [];

        for (let r = 0; r < row; r++) {
            range.push({ row: r, col });
        }

        const newGrid = [...grid];
        newGrid[row][col] = {
            ...newGrid[row][col],
            formula: { type: "AVG", range }
        };

        setGrid(recalculateGrid(newGrid));
    };




    return (
        <div>
            <div className="controls">
                <button onClick={addRow}>Add Row</button>
                <button onClick={deleteRow}>Delete Row</button>
                <button onClick={addColumn}>Add Column</button>
                <button onClick={deleteColumn}>Delete Column</button>
                <button onClick={makeBold}>Bold</button>
                <button onClick={makeItalic}>Italic</button>
                <button onClick={copyCell}>Copy Cell</button>
                <button onClick={pasteCell}>Paste Cell</button>
                <input
                    type="color"
                    onChange={(e) => applyColor(e.target.value)}
                />

            </div>
            <table className="spreadsheet-table">
                <thead>
                    <tr>
                        <th></th>
                        {grid[0].map((_, colIndex) => (
                            <th key={colIndex}>{ColumnName(colIndex)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {grid.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                            <th>{rowIndex + 1}</th>
                            {row.map((cell, colIndex) => (
                                <td key={colIndex}>
                                    <input

                                        className={`cell-input ${selectedCell &&
                                            selectedCell.row === rowIndex &&
                                            selectedCell.col === colIndex
                                            ? "selected"
                                            : ""
                                            }`}
                                        style={{
                                            fontWeight: cell.bold ? "bold" : "normal",
                                            fontStyle: cell.italic ? "italic" : "normal",
                                            backgroundColor: cell.bgColor
                                        }}
                                        value={cell.value}
                                        onClick={() => {
                                            setSelectedCell({ row: rowIndex, col: colIndex });
                                        }}
                                        onChange={(e) => {
                                            const inputValue = e.target.value;
                                            const newGrid = [...grid];
                                            const cell = newGrid[rowIndex][colIndex];

                                            // agar formula hai to manual overwrite nahi
                                            if (!cell.formula) {
                                                cell.value = inputValue;
                                            }

                                            setGrid(recalculateGrid(newGrid));
                                        }}


                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="controls">




                <button onClick={copyColumn}>Copy Column</button>
                <button onClick={pasteColumn}>Paste Column</button>

                <button onClick={saveToJSON}>Save JSON</button>

                <label className="load-btn">
                    Load JSON
                    <input
                        type="file"
                        accept=".json"
                        onChange={loadFromJSON}
                        hidden
                    />
                </label>
                <button onClick={Sum}>SUM</button>
                <button onClick={Average}>AVERAGE</button>



            </div>
        </div>
    );
}

export default Spreadsheet;
