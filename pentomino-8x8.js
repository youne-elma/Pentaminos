const LETTERS = "ABCDEFGH";
const PIECES = [
  "F",
  "I",
  "L",
  "N",
  "P",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];
const COLORS = {
  F: "#ef476f",
  I: "#118ab2",
  L: "#ff9f1c",
  N: "#8b5cf6",
  P: "#06d6a0",
  T: "#f97316",
  U: "#3b82f6",
  V: "#84cc16",
  W: "#ec4899",
  X: "#14b8a6",
  Y: "#eab308",
  Z: "#6366f1",
};
const PENTOMINOES = {
  F: [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 2],
  ],
  I: [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
  ],
  L: [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 3],
  ],
  P: [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [0, 2],
  ],
  N: [
    [2, 0],
    [3, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  T: [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
    [1, 2],
  ],
  U: [
    [0, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  V: [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  W: [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 2],
  ],
  X: [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ],
  Y: [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 1],
  ],
  Z: [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 2],
  ],
};
const PIECE_ORIENTATIONS = Object.fromEntries(
  Object.entries(PENTOMINOES).map(([piece, cells]) => [
    piece,
    orientations(cells),
  ]),
);
const DEFAULT_BLOCKED = ["0,0", "7,0", "0,7", "7,7"];
const CELL_LABELS = [
  ["1", "2", "3", "4", "5", "6", "7", "8"],
  ["9", "10", "11", "12", "13", "14", "15", "16"],
  ["17", "18", "19", "20", "21", "22", "23", "24"],
  ["25", "26", "27", "28", "29", "30", "31", "Lun"],
  ["Mar", "Mer", "Jeu", "Ven", "Sam", "Dim", "Jan", "Fevr"],
  ["Mars", "Avr", "Mai", "Juin", "Juil", "Aout", "Sept", "Oct"],
  ["1900s", "1910s", "1920s", "Nov", "Dec", "1930s", "1940s", "1950s"],
  [
    "1960s",
    "1970s",
    "1980s",
    "1990s",
    "2000s",
    "2010s",
    "2020s",
    "2030s",
  ],
];

function cellName(x, y) {
  return `${LETTERS[x]}${y + 1}`;
}

function cellLabel(x, y) {
  return CELL_LABELS[y][x];
}

function normalize(cells) {
  const minX = Math.min(...cells.map(([x]) => x));
  const minY = Math.min(...cells.map(([, y]) => y));
  return cells
    .map(([x, y]) => [x - minX, y - minY])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

function shapeKey(cells) {
  return cells.map(([x, y]) => `${x},${y}`).join(";");
}

function orientations(cells) {
  const seen = new Map();
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      const transformed = cells.map(([x, y]) => [x * sx, y * sy]);
      for (const candidate of [
        normalize(transformed),
        normalize(transformed.map(([x, y]) => [y, x])),
      ]) {
        seen.set(shapeKey(candidate), candidate);
      }
    }
  }
  return [...seen.values()];
}

function createPentominoBoard(boardEl, onCellClick) {
  boardEl.replaceChildren();
  boardEl.append(document.createElement("div"));
  for (const letter of LETTERS) {
    const axis = document.createElement("div");
    axis.className = "axis";
    axis.textContent = letter;
    boardEl.append(axis);
  }
  for (let y = 0; y < 8; y += 1) {
    const rowAxis = document.createElement("div");
    rowAxis.className = "axis";
    rowAxis.textContent = String(y + 1);
    boardEl.append(rowAxis);
    for (let x = 0; x < 8; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      cell.dataset.coord = cellName(x, y);
      cell.dataset.label = cellLabel(x, y);
      if (onCellClick) cell.addEventListener("click", () => onCellClick(x, y));
      boardEl.append(cell);
    }
  }
}

function renderPentominoBoard({
  boardEl,
  coordsEl,
  placements,
  blockedCells,
  fixedPlacements,
  fixedLabel = "Imposée",
}) {
  const sorted = [...placements].sort((a, b) =>
    a.piece.localeCompare(b.piece),
  );
  const byCell = new Map();
  for (const placement of sorted) {
    for (const [x, y] of placement.cells) {
      byCell.set(`${x},${y}`, placement.piece);
    }
  }

  for (const cell of boardEl.querySelectorAll(".cell")) {
    const key = `${cell.dataset.x},${cell.dataset.y}`;
    const piece = byCell.get(key);
    const blocked = blockedCells.has(key);
    cell.classList.toggle("blocked", blocked);
    cell.classList.toggle("empty", !blocked && !piece);
    cell.classList.toggle("fixed", fixedPlacements.has(piece));
    cell.style.backgroundColor = piece ? COLORS[piece] : "";
    cell.dataset.detail = piece ? cell.dataset.label : cell.dataset.coord;
    cell.textContent = piece || cell.dataset.label;
  }

  const lines = sorted.map(({ piece, cells }) => {
    const row = document.createElement("div");
    row.className = "coord-line";
    const title = document.createElement("strong");
    title.textContent = piece;
    const coords = document.createElement("span");
    if (fixedPlacements.has(piece)) {
      const label = document.createElement("span");
      label.className = "coord-fixed";
      label.textContent = fixedLabel + " ";
      coords.append(label);
    }
    coords.append(
      cells
        .map(([x, y]) => `${cellLabel(x, y)} (${cellName(x, y)})`)
        .join(" "),
    );
    row.append(title, coords);
    return row;
  });
  coordsEl.replaceChildren(...lines);
}

function createPentominoButton(piece) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "legend-item";
  button.dataset.piece = piece;
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  swatch.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 5; index += 1) {
    const mini = document.createElement("span");
    mini.className = "mini-cell";
    mini.style.background = COLORS[piece];
    swatch.append(mini);
  }
  const label = document.createElement("span");
  label.textContent = piece;
  button.append(swatch, label);
  setPentominoButtonShape(button, PIECE_ORIENTATIONS[piece][0]);
  return button;
}

function setPentominoButtonShape(button, shape) {
  const miniCells = button.firstElementChild.children;
  for (const [index, [x, y]] of shape.entries()) {
    miniCells[index].style.gridColumn = String(x + 1);
    miniCells[index].style.gridRow = String(y + 1);
  }
}

function startPentominoSearch({
  limit,
  blocked,
  fixed,
  orientationsByPiece = PIECE_ORIENTATIONS,
  onSolution,
  onDone,
  onError,
}) {
  const source = `(${solverWorker.toString()})(${solutionSignature.toString()})`;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  let worker = null;

  function cancel() {
    worker?.terminate();
    worker = null;
    URL.revokeObjectURL(url);
  }

  function fail() {
    if (!worker) return;
    cancel();
    onError();
  }

  try {
    worker = new Worker(url);
    worker.onmessage = ({ data }) => {
      if (!worker) return;
      if (data.type === "solution") onSolution(data.solution);
      if (data.type === "done") {
        cancel();
        onDone(data);
      }
    };
    worker.onerror = fail;
    worker.onmessageerror = fail;
    worker.postMessage({
      limit,
      blocked: [...blocked],
      fixed: [...fixed],
      orientationsByPiece,
    });
  } catch (error) {
    cancel();
    throw error;
  }
  return cancel;
}

function solutionSignature(solution) {
  return solution
    .map(({ piece, cells }) => {
      const sortedCells = [...cells].sort(
        (a, b) => a[1] - b[1] || a[0] - b[0],
      );
      const cellsKey = sortedCells.map(([x, y]) => `${x},${y}`).join(";");
      return `${piece}:${cellsKey}`;
    })
    .sort()
    .join("|");
}

function solverWorker(solutionSignature) {
  const BOARD_SIZE = 8;

  function regionsAreDivisibleByFive(board) {
    // Chaque pièce couvre ses cinq cases dans une seule zone libre.
    const unchecked = new Set(board);
    for (const cell of board) {
      if (!unchecked.delete(cell)) continue;
      const region = [cell.split(",").map(Number)];
      for (let index = 0; index < region.length; index += 1) {
        const [x, y] = region[index];
        const neighbors = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        for (const [nx, ny] of neighbors) {
          if (unchecked.delete(`${nx},${ny}`)) region.push([nx, ny]);
        }
      }
      if (region.length % 5 !== 0) return false;
    }
    return true;
  }

  function buildRows(board, pieces) {
    const placements = [];
    for (const [piece, shapes] of pieces) {
      for (const shape of shapes) {
        const width = Math.max(...shape.map(([x]) => x)) + 1;
        const height = Math.max(...shape.map(([, y]) => y)) + 1;
        for (
          let yOffset = 0;
          yOffset <= BOARD_SIZE - height;
          yOffset += 1
        ) {
          for (
            let xOffset = 0;
            xOffset <= BOARD_SIZE - width;
            xOffset += 1
          ) {
            const placed = shape.map(([x, y]) => [x + xOffset, y + yOffset]);
            if (placed.every(([x, y]) => board.has(`${x},${y}`))) {
              const columns = [
                `piece:${piece}`,
                ...placed.map(([x, y]) => `cell:${x},${y}`),
              ];
              placements.push({
                placement: { piece, cells: placed },
                columns,
              });
            }
          }
        }
      }
    }
    return placements;
  }

  function solve({ limit, blocked, fixed, orientationsByPiece }) {
    const board = new Set();
    for (let y = 0; y < BOARD_SIZE; y += 1) {
      for (let x = 0; x < BOARD_SIZE; x += 1) {
        board.add(`${x},${y}`);
      }
    }
    for (const cell of blocked) board.delete(cell);
    const pieces = new Map(Object.entries(orientationsByPiece));
    for (const { piece, cells } of fixed) {
      if (cells.length !== 5 || !pieces.delete(piece)) return 0;
      for (const [x, y] of cells) {
        if (!board.delete(`${x},${y}`)) return 0;
      }
    }
    if (board.size !== 5 * pieces.size || !regionsAreDivisibleByFive(board)) {
      return 0;
    }

    const rows = buildRows(board, pieces);
    const columns = [
      ...[...pieces.keys()].map((piece) => `piece:${piece}`),
      ...[...board].map((cell) => `cell:${cell}`),
    ];
    const columnCount = columns.length;
    const columnIndex = new Map(columns.map((key, index) => [key, index]));
    const rowSize = 6; // Une contrainte pour la pièce et une pour chacune de ses cinq cases.
    const nodeCount = columnCount + rows.length * rowSize;
    // Chaque colonne forme une liste circulaire de placements encore disponibles.
    const up = new Int32Array(nodeCount);
    const down = new Int32Array(nodeCount);
    const columnOf = new Int32Array(nodeCount);
    const rowStart = new Int32Array(nodeCount);
    const columnSizes = new Int32Array(columnCount);
    const root = columnCount;
    const previousColumn = new Int32Array(columnCount + 1);
    const nextColumn = new Int32Array(columnCount + 1);

    for (let column = 0; column < columnCount; column += 1) {
      up[column] = column;
      down[column] = column;
      previousColumn[column] = column === 0 ? root : column - 1;
      nextColumn[column] = column + 1;
    }
    previousColumn[root] = columnCount === 0 ? root : columnCount - 1;
    nextColumn[root] = 0;
    for (const [index, row] of rows.entries()) {
      const first = columnCount + index * rowSize;
      for (const [offset, key] of row.columns.entries()) {
        const node = first + offset;
        const column = columnIndex.get(key);
        rowStart[node] = first;
        columnOf[node] = column;
        up[node] = up[column];
        down[node] = column;
        down[up[column]] = node;
        up[column] = node;
        columnSizes[column] += 1;
      }
    }

    const partial = [];
    const seenSolutions = new Set();
    let found = 0;

    function cover(column) {
      for (let node = down[column]; node !== column; node = down[node]) {
        const first = rowStart[node];
        for (let member = first; member < first + rowSize; member += 1) {
          if (member === node) continue;
          down[up[member]] = down[member];
          up[down[member]] = up[member];
          columnSizes[columnOf[member]] -= 1;
        }
      }
    }

    function uncover(column) {
      for (let node = up[column]; node !== column; node = up[node]) {
        const first = rowStart[node];
        for (let member = first + rowSize - 1; member >= first; member -= 1) {
          if (member === node) continue;
          down[up[member]] = member;
          up[down[member]] = member;
          columnSizes[columnOf[member]] += 1;
        }
      }
    }

    function search() {
      if (found >= limit) return;
      if (nextColumn[root] === root) {
        const solution = [
          ...fixed,
          ...partial.map((rowIndex) => rows[rowIndex].placement),
        ];
        const signature = solutionSignature(solution);
        if (seenSolutions.has(signature)) return;
        seenSolutions.add(signature);
        found += 1;
        postMessage({ type: "solution", solution });
        return;
      }

      let bestColumn = nextColumn[root];
      for (let column = bestColumn; column !== root; column = nextColumn[column]) {
        if (columnSizes[column] === 0) return;
        if (columnSizes[column] < columnSizes[bestColumn]) bestColumn = column;
      }
      // La colonne choisie est commune à toutes les branches de cette étape.
      cover(bestColumn);
      for (let node = down[bestColumn]; node !== bestColumn; node = down[node]) {
        const first = rowStart[node];
        for (let member = first; member < first + rowSize; member += 1) {
          const column = columnOf[member];
          nextColumn[previousColumn[column]] = nextColumn[column];
          previousColumn[nextColumn[column]] = previousColumn[column];
          if (member !== node) cover(column);
        }
        partial.push((first - columnCount) / rowSize);
        search();
        partial.pop();
        for (let member = first + rowSize - 1; member >= first; member -= 1) {
          if (member !== node) uncover(columnOf[member]);
        }
        // Ajouter les colonnes en fin de liste conserve l'ordre historique des essais.
        for (let member = first; member < first + rowSize; member += 1) {
          const column = columnOf[member];
          const last = previousColumn[root];
          previousColumn[column] = last;
          nextColumn[column] = root;
          nextColumn[last] = column;
          previousColumn[root] = column;
        }
        if (found >= limit) break;
      }
      uncover(bestColumn);
    }

    search();
    return found;
  }

  onmessage = (event) => {
    const started = performance.now();
    const count = solve(event.data);
    postMessage({
      type: "done",
      count,
      elapsedMs: performance.now() - started,
    });
  };
}
