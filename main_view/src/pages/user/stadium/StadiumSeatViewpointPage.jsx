import { SeatStatusGrid } from '@/components/users'
import { ViewImageModal } from '@/components'
import { useParams } from 'react-router-dom';
import { useSeatManagerSelectors, seatManagerActions } from '@/store';
import { useEffect, useState } from 'react';

const StadiumSeatViewpointPage = () => {
    const { sectionId } = useParams()
    const [isOpen, setIsOpen] = useState(false)
    const rows = useSeatManagerSelectors.useNewRows()
    const viewpoints = useSeatManagerSelectors.useCurrentViewpoints()

    
    useEffect(() => {
        seatManagerActions.getSeatAsGrid(sectionId)
    }, [])

    const onClick = (rowName, i, seat) => {
        seatManagerActions.getSeatViewpoints(seat.id).then(() => {
            setIsOpen(true)
        })
    }

    const handleViewpointClose = () => {
        
        setIsOpen(false)
    }

    
    // ViewImageModal = ({ canEdit, onDelete, isOpen, onClose, viewpoints
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#fefcf8] via-[#faf6f0] to-[#f5f1ea]">
            <SeatStatusGrid rows={rows} onSeatClick={onClick}>

            </SeatStatusGrid>

            <ViewImageModal 
                isOpen={isOpen} 
                onClose={handleViewpointClose} 
                viewpoints={viewpoints} 
                canEdit={false} />
        </div>
    )
}

export default StadiumSeatViewpointPage;
