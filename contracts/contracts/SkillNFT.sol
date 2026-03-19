// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SkillNFT is ERC721URIStorage, Ownable {
    uint256 public nextTokenId;
    mapping(uint256 => string) public tokenSkills;
    mapping(address => uint256[]) public userTokens;

    event SkillMinted(address indexed user, uint256 indexed tokenId, string skill, string tokenUri);

    constructor(address initialOwner) ERC721("ProofOfSkillBadge", "PSKILL") Ownable(initialOwner) {}

    function mintSkill(address user, string memory skill, string memory tokenUri) external onlyOwner returns (uint256) {
        uint256 tokenId = ++nextTokenId;
        _safeMint(user, tokenId);
        _setTokenURI(tokenId, tokenUri);

        tokenSkills[tokenId] = skill;
        userTokens[user].push(tokenId);

        emit SkillMinted(user, tokenId, skill, tokenUri);
        return tokenId;
    }

    function getUserSkills(address user) external view returns (uint256[] memory) {
        return userTokens[user];
    }
}
