import React, { useEffect, useRef, useState } from 'react'
import './NewVendor.css'
function Vendor({ hideVendorModal }) {
  const [closing, setClosing] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const finishClose = () => {
    hideVendorModal(false)
  }

  const handleClose = () => {
    if (closing) return
    setClosing(true)
    const el = containerRef.current
    if (!el) return finishClose()
    const onAnimEnd = () => {
      el.removeEventListener('animationend', onAnimEnd)
      finishClose()
    }
    el.addEventListener('animationend', onAnimEnd)
  }

  const onBackdropClick = (e) => {
    if (e.target === e.currentTarget) handleClose()
  }

  return (
    <div className='ModalBackdrop' onClick={onBackdropClick}>
        <div ref={containerRef} className={`ModalContainer ${closing ? 'closing' : ''}`}>
            <button className="closeButton" onClick={handleClose}>❌</button>
            <div className="title"></div>
            <h1>Enter the Vendor details</h1>
            <div className="body">
                <form>
                    <label>Vendor ID:</label>
                    <input type="text" name="vendorId" disabled placeholder='Auto Generated ID'/> <br/>
                    <label>Vendor Name:</label>
                    <input type="text" name="vendorName" placeholder='Enter the Vendor Name' /> <br/>
                    <label>Vendor Email:</label>
                    <input type="email" name="vendorEmail" placeholder='Enter the Vendor Email address' /> <br/>
                    
                </form>
            </div>
            <div className="footer">
                <button className="submitBtn">Submit</button>
                <button className="cancelBtn" onClick={handleClose}>Cancel</button>
            </div>
        </div>
    </div>
  )
}

export default Vendor