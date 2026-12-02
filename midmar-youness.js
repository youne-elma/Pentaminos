function startYounessSearch({ onProgress, onDone, onError }) {
  const symmetries = [];
  for (const swapAxes of [false, true]) {
    for (const flipX of [false, true]) {
      for (const flipY of [false, true]) {
        symmetries.push({ swapAxes, flipX, flipY });
      }
    }
  }

  // F a huit orientations distinctes. En fixer une donne un représentant par famille de pavages.
  const orientationsByPiece = {
    ...PIECE_ORIENTATIONS,
    F: [PIECE_ORIENTATIONS.F[0]],
  };
  const tilings = [];
  return startPentominoSearch({
    limit: Infinity,
    blocked: DEFAULT_BLOCKED,
    fixed: [],
    orientationsByPiece,
    onSolution(solution) {
      // Une rotation ou une symétrie conserve les contacts entre les pièces.
      const pieces = indexYounessPieces(solution);
      for (const symmetry of symmetries) tilings.push({ pieces, symmetry });
      if (tilings.length === symmetries.length || tilings.length % 256 === 0) {
        onProgress(tilings.length);
      }
    },
    onDone() {
      onDone(tilings);
    },
    onError,
  });
}

function indexYounessPieces(solution) {
  const board = Array.from({ length: LETTERS.length }, () => []);
  const pieces = new Map();
  for (const placement of solution) {
    pieces.set(placement.piece, { placement, neighbors: new Set() });
    for (const [x, y] of placement.cells) board[y][x] = placement.piece;
  }
  for (const { placement, neighbors } of pieces.values()) {
    for (const [x, y] of placement.cells) {
      for (const other of [board[y][x + 1], board[y + 1]?.[x]]) {
        if (!other || other === placement.piece) continue;
        neighbors.add(other);
        pieces.get(other).neighbors.add(placement.piece);
      }
    }
  }
  return pieces;
}

function transformYounessPlacement(placement, { swapAxes, flipX, flipY }) {
  const edge = LETTERS.length - 1;
  const cells = placement.cells.map(([x, y]) => {
    const column = swapAxes ? y : x;
    const row = swapAxes ? x : y;
    return [flipX ? edge - column : column, flipY ? edge - row : row];
  });
  cells.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return { piece: placement.piece, cells };
}

function expandYounessTiling(tiling) {
  return Array.from(tiling.pieces.values(), ({ placement }) =>
    transformYounessPlacement(placement, tiling.symmetry),
  );
}

function chooseYounessPlacement(tilings, piece, fixedPlacements, previousPiece) {
  let bestNeighbors = -1;
  let bestFixedNeighbors = -1;
  let bestPlacement = null;
  let bestPosition = null;
  let matchingTilings = [];

  for (const tiling of tilings) {
    const { placement, neighbors } = tiling.pieces.get(piece);
    if (previousPiece && !neighbors.has(previousPiece)) continue;
    if (neighbors.size < bestNeighbors) continue;
    let fixedNeighbors = 0;
    for (const neighbor of neighbors) {
      if (fixedPlacements.has(neighbor)) fixedNeighbors += 1;
    }
    if (neighbors.size === bestNeighbors && fixedNeighbors < bestFixedNeighbors) {
      continue;
    }

    const oriented = transformYounessPlacement(placement, tiling.symmetry);
    const position = shapeKey(oriented.cells);
    if (neighbors.size > bestNeighbors || fixedNeighbors > bestFixedNeighbors) {
      bestNeighbors = neighbors.size;
      bestFixedNeighbors = fixedNeighbors;
      bestPlacement = oriented;
      bestPosition = position;
      matchingTilings = [];
    }
    // Conserver la pose et son score garantit aussi les voisins dans le pavage final.
    if (position === bestPosition) matchingTilings.push(tiling);
  }

  return {
    placement: bestPlacement,
    neighborCount: bestNeighbors,
    tilings: matchingTilings,
  };
}
