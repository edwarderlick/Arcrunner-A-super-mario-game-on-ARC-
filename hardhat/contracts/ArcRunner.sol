// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ArcRunner {
    struct ScoreEntry {
        address player;
        uint256 score;
        uint256 coins;
        uint256 duration;
        uint256 timestamp;
    }

    mapping(address => uint256) public bestScore;
    mapping(address => uint256) public totalGames;
    ScoreEntry[] public allScores;

    event ScoreSubmitted(
        address indexed player,
        uint256 score,
        uint256 coins,
        uint256 duration,
        uint256 timestamp
    );

    function submitScore(
        uint256 score,
        uint256 coins,
        uint256 duration
    ) external {
        if (score > bestScore[msg.sender]) {
            bestScore[msg.sender] = score;
        }
        totalGames[msg.sender]++;
        allScores.push(
            ScoreEntry({
                player: msg.sender,
                score: score,
                coins: coins,
                duration: duration,
                timestamp: block.timestamp
            })
        );
        emit ScoreSubmitted(
            msg.sender,
            score,
            coins,
            duration,
            block.timestamp
        );
    }

    function getBestScore(address player) external view returns (uint256) {
        return bestScore[player];
    }

    function getTotalGames(address player) external view returns (uint256) {
        return totalGames[player];
    }

    function getTopScores(
        uint256 limit
    ) external view returns (ScoreEntry[] memory) {
        uint256 count = allScores.length < limit ? allScores.length : limit;
        ScoreEntry[] memory top = new ScoreEntry[](count);
        for (uint256 i = 0; i < count; i++) {
            top[i] = allScores[allScores.length - 1 - i];
        }
        return top;
    }
}
