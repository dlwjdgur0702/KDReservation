package com.team_tree.urmole.interfaces.dto.response;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import lombok.Data;

@Data
public class PageResponseDTO<E> {
    private List<E> dtoList;
    private List<Integer> pageNumberList;
    private PageRequestDTO pageRequestDTO;
    private boolean prev, next;
    private int totalCount, prevPage, nextPage, totalPage, current, lastPageNumber;

    // @Builder(builderClassName = "withAll")
    public PageResponseDTO(List<E> dtoList, PageRequestDTO pageRequestDTO, long totalCount) {
        this.dtoList = dtoList;
        this.pageRequestDTO = pageRequestDTO;
        this.totalCount = (int)totalCount;
        
        // 현재 페이지의 화면 상의 페이지 끝.
        int end = (int) (Math.ceil(pageRequestDTO.getPage() / 10.0)) * 10;

        // 시작 페이지.
        int start = end - 9;

        // 데이터의 개수를 사이즈로 나누어 반올림하여 마지막 페이지를 계산.
        int last = (int) (Math.ceil( (totalCount / (double) pageRequestDTO.getSize())));

        // 현재 페이지가 마지막 페이지 보다 크면 마지막 페이지를 반환.
        end = end > last ? last : end;

        // 이전 페이지의 버튼 활성화 여부.
        this.prev = start > 1;

        // 다음 페이지 버튼 활성화 여부.
        this.next = totalCount > end * pageRequestDTO.getSize();

        // 계산한 시작 페이지와 마지막 페이지를 시퀀스 순서대로 리스트 저장.
        this.pageNumberList = IntStream.rangeClosed(start, end).boxed().collect(Collectors.toList());

        // 이전 페이지가 존재한다면, 이전 페이지 인덱스에 인덱스 저장.
        if(prev) {
            this.prevPage = start - 1;
        }

        // 다음 페이지가 존재하면, 다음 페이지 인덱스에 인덱스 저장.
        if(next) {
            this.nextPage = end + 1;
        }

        // 페이지의 개수.
        this.totalPage = this.pageNumberList.size();

        this.lastPageNumber = last;

        // 현재 페이지.
        this.current = pageRequestDTO.getPage();
    }
};