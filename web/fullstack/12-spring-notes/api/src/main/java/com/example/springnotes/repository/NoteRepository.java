package com.example.springnotes.repository;

import com.example.springnotes.domain.Note;
import com.example.springnotes.domain.NoteStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NoteRepository extends JpaRepository<Note, Long> {
    @Query("""
            select n.id from Note n
            where n.owner.id = :ownerId
              and (:status is null or n.status = :status)
              and (:q is null or lower(n.title) like lower(concat('%', :q, '%'))
                   or lower(n.body) like lower(concat('%', :q, '%')))
            """)
    Page<Long> searchIds(
            @Param("ownerId") Long ownerId,
            @Param("status") NoteStatus status,
            @Param("q") String q,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"activities", "activities.actor"})
    @Query("select n from Note n where n.id in :ids")
    List<Note> findWithActivitiesByIdIn(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = {"activities", "activities.actor"})
    @Query("select n from Note n where n.id = :id and n.owner.id = :ownerId")
    Optional<Note> findOwned(@Param("id") Long id, @Param("ownerId") Long ownerId);
}
